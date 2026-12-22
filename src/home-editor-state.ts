import {gardenObjects,plus,type Plus} from './home-plus';
import { availableHome, craftHome, CATALOG, objectCells, layoutError, placeHome, storeHome, type HomeObject } from './homestead';
import type { Save } from './rules';

type Snapshot = { extra:Plus; berries:number; owned:number[]; objects:HomeObject[]; nextId:number };
export class HomeEditorSession {
  selection:HomeObject|null=null;
  private history:Snapshot[]=[];
  constructor(readonly save:Save,private full:()=>boolean){}
  get canUndo(){return this.history.length>0;}
  choose(kind:number){this.selection={uid:0,kind,column:5,row:7,rotation:0};}
  select(uid:number){const o=gardenObjects(this.save).find(o=>o.uid===uid);this.selection=o?{...o}:null;}
  cancel(){this.selection=null;}
  move(column:number,row:number){if(this.selection){this.selection.column=column;this.selection.row=row;}}
  rotate(){if(this.selection)this.selection.rotation=(this.selection.rotation+1)%4;}
  error(){const o=this.selection;if(!o)return '';if(!o.uid&&availableHome(this.save,o.kind)<=0)return '먼저 물건을 만들어 주세요.';return layoutError(gardenObjects(this.save).filter(x=>x.uid!==o.uid).concat({...o,uid:o.uid||this.save.homestead.nextId}));}
  private snapshot():Snapshot{return {extra:structuredClone(plus(this.save)),berries:this.save.berries,owned:[...this.save.homestead.owned],objects:this.save.homestead.objects.map(o=>({...o})),nextId:this.save.homestead.nextId};}
  private remember(s:Snapshot){this.history.push(s);if(this.history.length>20)this.history.shift();}
  craft(kind:number){const old=this.snapshot(),error=craftHome(this.save,kind,this.full());if(!error){this.remember(old);this.choose(kind);}return error;}
  place(){const o=this.selection;if(!o)return '놓을 물건을 골라 주세요.';const old=this.snapshot(),error=placeHome(this.save,o.kind,o.column,o.row,o.rotation,this.full(),o.uid||undefined);if(!error){this.remember(old);this.cancel();}return error;}
  /** 놓을 수 있는 자리인지. 물건이 있는지는 따지지 않아요. */
  spotError(o=this.selection){return o?layoutError(gardenObjects(this.save).filter(x=>x.uid!==o.uid).concat({...o,uid:o.uid||this.save.homestead.nextId})):'';}
  /** 값을 내고 만들어 바로 놓기. 자리나 베리가 안 맞으면 아무것도 바꾸지 않아요. */
  make(){const o=this.selection;if(!o||o.uid)return '놓을 물건을 골라 주세요.';const old=this.snapshot(),error=this.spotError()||craftHome(this.save,o.kind,this.full())||placeHome(this.save,o.kind,o.column,o.row,o.rotation,this.full());if(error){this.restore(old);return error;}this.remember(old);this.cancel();return '';}
  /** 놓인 물건을 돌려 바로 저장해요. 옆 물건에 걸리면 자리를 한 칸 당기거나 다음 방향으로 넘어가요. */
  turn(){
    const o=this.selection;if(!o?.uid)return false;const old=this.snapshot();
    for(let step=1;step<4;step++)for(const [dx,dz] of [[0,0],[-1,0],[0,-1]]){const next={...o,rotation:(o.rotation+step)%4,column:o.column+dx,row:o.row+dz};
      if(this.spotError(next)||placeHome(this.save,o.kind,next.column,next.row,next.rotation,this.full(),o.uid))continue;this.remember(old);this.selection=next;return true;}
    return false;
  }
  store(){const o=this.selection;if(!o?.uid)return false;const old=this.snapshot();if(!storeHome(this.save,o.uid))return false;this.remember(old);this.cancel();return true;}
  sell(kind:number){
    if(!Number.isInteger(kind)||kind<24||kind>=60||availableHome(this.save,kind)<1)return 0;
    const value=Math.floor(CATALOG[kind].price/2);
    if(this.save.berries+value>1e9)return 0;
    this.remember(this.snapshot());plus(this.save).owned[kind-24]--;
    this.save.berries+=value;this.cancel();return value;
  }
  batch(action:()=>void){const before=this.snapshot();action();this.remember(before);}
  align(){
    const before=this.snapshot(),items=gardenObjects(this.save).map(o=>({...o}));
    if(!items.length)return false;
    items.sort((a,b)=>a.kind-b.kind||a.uid-b.uid);
    const next:HomeObject[]=[],used=new Set<number>();
    for(const item of items){
      let found=false;
      for(let cell=0;cell<144;cell++){
        if(used.has(cell))continue;
        const candidate={...item,column:cell%12,row:Math.floor(cell/12)};
        if(!layoutError([...next,candidate])){next.push(candidate);for(const c of objectCells(candidate))used.add(c.row*12+c.column);found=true;break}
      }
      if(!found)return false;
    }
    this.remember(before);this.cancel();
    this.save.homestead.objects=next.filter(o=>o.kind<24);
    plus(this.save).objects=next.filter(o=>o.kind>=24);
    return true;
  }
  row(){
    const o=this.selection;if(!o||o.uid)return 0;
    let count=0;const before=this.snapshot(),item=CATALOG[o.kind];
    for(let i=0;i<4;i++){
      if(placeHome(this.save,o.kind,o.column+i*(o.rotation%2?item.h:item.w),o.row,o.rotation,this.full()))break;
      count++;
    }
    if(count){this.remember(before);this.cancel()}return count;
  }
  private restore(old:Snapshot){this.save.homePlus=old.extra;this.save.berries=old.berries;this.save.homestead.owned=old.owned;this.save.homestead.objects=old.objects;this.save.homestead.nextId=old.nextId;}
  undo(){const old=this.history.pop();if(!old)return false;this.restore(old);this.cancel();return true;}
}

export function homeCellAt(x:number,z:number){return {column:Math.floor((x+12)/2),row:Math.floor((z+12)/2)};}
