import {generateCurriculumQuestion,type CurriculumQuestion} from './curriculum';
import {generateGradeQuestion} from './grade-content';
import type {NewCurriculumUnitId,SchoolGrade} from './rules';

export interface WorkshopMathRecipe{
 grade:SchoolGrade;
 badge:string;
 flavor:string;
 question:CurriculumQuestion;
}

type RecipeTarget={unit:NewCurriculumUnitId;mission:number;badge:string;flavor:string};

/** 학년별 성취기준에 맞춰 기존 curriculum 문항(분수 합치기·소수 계량·비율 섞기·들이 측정 등)을 물약 계량으로 연결해요. */
const GRADE_TARGETS:Record<SchoolGrade,readonly RecipeTarget[]>={
 1:[
  {unit:'fractionDecimal',mission:0,badge:'1학년 · 수 모으기',flavor:'약초 재료를 알맞게 모아 가마솥에 넣어요.'},
  {unit:'fractionDecimal',mission:2,badge:'1학년 · 10 만들기',flavor:'물약 병을 가득 채우려면 몇 개가 더 필요할까요?'},
  {unit:'measurement',mission:3,badge:'1학년 · 들이 비교',flavor:'어느 물약 병에 더 많이 담기는지 비교해요.'},
 ],
 2:[
  {unit:'fractionDecimal',mission:3,badge:'2학년 · 길이 합치기',flavor:'약초 줄기의 길이를 정확히 합쳐 계량해요.'},
  {unit:'fractionDecimal',mission:4,badge:'2학년 · 길이 빼기',flavor:'남은 약초 끈의 길이를 알맞게 재어요.'},
  {unit:'plane',mission:1,badge:'2학년 · 수 계량',flavor:'가마솥에 넣을 약초 알갱이 수를 세어 봐요.'},
 ],
 3:[
  {unit:'fractionDecimal',mission:4,badge:'3학년 · 소수 계량',flavor:'물약 눈금 0.1L 단위를 소수로 정확히 읽어요.'},
  {unit:'fractionDecimal',mission:6,badge:'3학년 · 분수와 소수',flavor:'소수로 적힌 물약 계량을 분수로 바꾸어 넣어요.'},
  {unit:'fraction',mission:0,badge:'3학년 · 분수 계량',flavor:'가마솥에 넣을 약초액의 분수를 맞춰요.'},
  {unit:'measurement',mission:0,badge:'3학년 · 들이 계량',flavor:'L와 mL 단위로 물약의 양을 알맞게 재어요.'},
  {unit:'fractionDecimal',mission:7,badge:'3학년 · 소수 크기 비교',flavor:'두 약초액 중 어느 쪽이 더 많은지 비교해요.'},
 ],
 4:[
  {unit:'fraction',mission:3,badge:'4학년 · 분수 합치기',flavor:'분모가 같은 두 약초액을 하나로 합쳐 넣어요.'},
  {unit:'fraction',mission:4,badge:'4학년 · 분수 덜어내기',flavor:'넘치지 않게 알맞은 분수만큼 덜어내요.'},
  {unit:'measurement',mission:2,badge:'4학년 · 소수 합치기',flavor:'소수점으로 적힌 물약 용량을 정확히 더해요.'},
  {unit:'measurement',mission:3,badge:'4학년 · 소수 덜어내기',flavor:'가마솥에 남은 물약 용량을 소수로 계산해요.'},
  {unit:'measurement',mission:1,badge:'4학년 · 소수 크기 비교',flavor:'소수 눈금을 보고 더 많은 용액을 골라요.'},
 ],
 5:[
  {unit:'fraction',mission:2,badge:'5학년 · 분수 합치기',flavor:'분모가 다른 두 약초액을 통분해서 합쳐요.'},
  {unit:'fraction',mission:3,badge:'5학년 · 분수 뺄셈',flavor:'통분해 필요한 만큼만 정확히 덜어내요.'},
  {unit:'fraction',mission:4,badge:'5학년 · 분수 곱셈',flavor:'물약 레시피를 배율에 맞게 곱해 계량해요.'},
  {unit:'fraction',mission:0,badge:'5학년 · 약분 계량',flavor:'분수를 기약분수로 간단히 정리해 넣어요.'},
  {unit:'fractionDecimal',mission:0,badge:'5학년 · 소수 곱셈',flavor:'소수 계량 스푼으로 여러 번 떠서 넣어요.'},
 ],
 6:[
  {unit:'fractionDecimal',mission:0,badge:'6학년 · 비율 섞기',flavor:'두 재료의 비를 바르게 맞춰 가마솥에 넣어요.'},
  {unit:'fractionDecimal',mission:3,badge:'6학년 · 비율 소수 계량',flavor:'재료 비율을 소수로 바꾸어 정확히 재어요.'},
  {unit:'fractionDecimal',mission:4,badge:'6학년 · 농도 백분율',flavor:'물약의 농도를 백분율(%)로 계산해 맞춰요.'},
  {unit:'fraction',mission:0,badge:'6학년 · 비의 성질',flavor:'같은 비율이 되도록 재료를 늘려 배합해요.'},
  {unit:'fraction',mission:3,badge:'6학년 · 비례배분',flavor:'전체 용액을 알맞은 비로 나누어 담아요.'},
 ],
};

/** 문제 그림 글자가 정답과 같고 문제 글에는 없으면(= 그림이 답을 알려 주면) 그림 글자를 '?'로 가려요. 정답 비노출 규칙. */
export function hideAnswerInVisual(q:CurriculumQuestion):CurriculumQuestion{
 const v=q.visual;
 if(v.kind!=='decimal')return q;
 const given=q.prompt+(q.detail??'');
 const shown=[`0.${v.tenths}`,...(v.compare===undefined?[]:[`0.${v.compare}`])];
 const ans=q.answer.trim();
 const leaks=shown.some(t=>t===ans&&!given.includes(t));
 return leaks?{...q,visual:{...v,hideLabels:true}}:q;
}

/** 레시피 번호와 학생 학년에 맞는 기존 curriculum 문항을 꺼내 공방 수학 레시피로 감싸요. */
export function generateWorkshopMathRecipe(
 grade:SchoolGrade,
 recipeId:number,
 attemptIndex=0,
 random:()=>number=Math.random,
):WorkshopMathRecipe{
 const g:SchoolGrade=grade>=1&&grade<=6?grade:3;
 const list=GRADE_TARGETS[g];
 const target=list[Math.abs(recipeId+attemptIndex)%list.length];
 const raw=g===3
  ?generateCurriculumQuestion(target.unit,target.mission,random)
  :generateGradeQuestion(g,target.unit,target.mission,random);
 const question=hideAnswerInVisual(raw);
 return {grade:g,badge:target.badge,flavor:target.flavor,question};
}
