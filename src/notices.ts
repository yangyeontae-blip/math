/** 운영자 공지. 수정 후 두 게임과 보조 주소를 다시 배포합니다. */
/** 공지 포스터(선생님 12/15): 그림 한 장 + 큰 제목 + 한 줄 설명 + 큰 버튼. 본문 전체는 '자세히'로만 펼쳐요. */
export interface NoticePoster {
  image: string; // public/art/notices/<id>.webp 의 파일 이름만 적어요.
  headline: string; // 큼직한 제목(그림 글자 없이 코드로 얹어요)
  sub: string; // 한 줄 설명
  stamp?: string; // 날짜·기한 도장
  steps?: { art: string; text: string }[]; // 1·2·3 단계 그림 칸(파일 이름, 짧은 글)
  cta: string; // 큰 버튼 글
}
export interface VillageNotice {
  id: string;
  title: string;
  publishedAt: string; // YYYY-MM-DD
  body: string;
  pinned: boolean;
  christmas?: boolean;
  newYear?: boolean; // 새해 기원 이벤트 동안만 보여요(burning.ts의 newYearActive)
  poster?: NoticePoster;
}

export const VILLAGE_NOTICES: readonly VillageNotice[] = [
  { id:'home-2026-12-22',title:'정원에 손님이 찾아와요',publishedAt:'2026-12-22',pinned:true,
    poster:{image:'home-2026-12-22.webp',headline:'우리 집에 놀러 와!',sub:'꽃밭 세 곳을 놓고 나비 요정을 만나요.',cta:'꾸미러 가요!'},
    body:'나의 집에서 오늘의 부탁에 도전해요. 정원에 물건을 놓고 집으로 돌아오면 손님이 선물을 두고 가요. 손님 도감에서 좋아하는 집을 살펴보세요.' },
  { id: 'farm-2026-12-22', title: '내 농장이 생겼어요: 나무를 심고 열매를 팔아요', publishedAt: '2026-12-22', pinned: true,
    poster: { image: 'farm-2026-12-22.webp', headline: '내 농장이 생겼어요', sub: '씨앗을 심으면 내일 열매가 열려요!', cta: '심으러 가요!' },
    body: '나의 집 옆에 내 농장이 생겼어요!\n\n· 상점거리 농수산물 가게에서 씨앗을 사요. 수산물 가게가 농수산물 가게로 바뀌었어요.\n· 나의 집 › 농장으로 가서 빈 자리에 심어요.\n· 다음 날이 되면 열매가 열려요. 문제 하나를 맞히면 여러 그루를 한 번에 거둬요.\n· 호두, 사과, 체리를 키울 수 있고, 레벨 50부터는 황금 배도 심어요.\n· 거둔 열매는 농수산물 가게에서 팔아요. 날마다 인기 열매는 1.2배예요.\n· 베리를 모으면 땅을 300칸까지 넓힐 수 있어요.\n\n며칠 못 와도 열매는 사라지지 않고 기다려요. 문제를 틀려도 손해가 없어요.' },
  { id: 'new-year-2026-12-22', title: '🌅 새해 기원 이벤트: 수학숲 경험치·베리 3배!', publishedAt: '2026-12-22', pinned: true, newYear: true,
    poster: { image: 'new-year-2026-12-22.webp', headline: '새해 기원 이벤트', sub: '수학숲은 경험치와 베리 3배! 다른 곳도 경험치 2배!', stamp: '12월 31일까지', cta: '수학숲에서 만나요!' },
    body: '한 해 동안 베리숲을 찾아 준 친구들, 고마워요. 새해 소원을 빌며 함께 모험해요!\n\n· 수학숲: 경험치 3배, 베리 3배\n· 다른 곳: 경험치 2배 (베리는 그대로예요)\n· 기간: 12월 31일 밤 11시 59분까지\n\n이벤트 동안 버닝타임은 쉬어요. 1월 1일에 다시 시작해요.\n힌트 없이 처음 맞힌 문제에 보상이 붙는 규칙은 그대로예요. 레벨업 선물과 한 번만 받는 완주 선물은 3배가 아니에요.' },
  { id: 'arena-rule-2026-12-20', title: '🏁 시합장 새 규칙: 하루 100판까지 보상을 다 받아요', publishedAt: '2026-12-20', pinned: true,
    poster: { image: 'arena-rule-2026-12-20.webp', headline: '시합장은 하루 100판까지!', sub: '그 뒤에는 보상이 4분의 1로 줄어요. 불타는 날 이벤트는 최대 3배!', cta: '알겠어요!' },
    body: '시합장 보상 규칙이 바뀌었어요.\n\n· 하루 100판까지는 보상을 다 받아요.\n· 100판이 넘으면 보상이 4분의 1로 줄어요.\n· 대신 불타는 날(버닝타임) 이벤트는 최대 3배까지 받아요.\n\n여러 친구가 오래오래 즐겁게 놀 수 있도록 정한 규칙이에요.' },
  { id: 'save-file-2026-12-20', title: '💾 내 모험은 저장 파일로 지켜요', publishedAt: '2026-12-20', pinned: true,
    poster: { image: 'keep-record-2026-12-20.webp', headline: '내 모험은 저장 파일로 지켜요', sub: '설정 › 저장 파일 내려받기를 눌러 두면 언제든 다시 찾을 수 있어요.', cta: '알겠어요!' },
    body: '모험 기록을 안전하게 지키는 방법을 알려 줄게요. 🍓\n\n왜 아이디 대신 파일이에요?\n아이디를 만들려면 부모님 동의를 받아야 하고 비밀번호도 기억해야 해서 복잡해요. 저장 파일은 버튼 하나면 끝이에요.\n\n저장하는 방법\n1. 설정을 열어요.\n2. 「저장 파일 내려받기」를 눌러요.\n3. 받은 파일을 잃어버리지 않게 잘 두어요. 모험을 많이 한 날마다 한 번씩 받아 두면 좋아요.\n\n꼭 지켜요\n· 파일 안을 고치면 그 파일은 다시 불러올 수 없어요.\n· 친구 파일을 불러오면 안 돼요. 내 파일만 써요.\n\n다른 기기에서 이어서 하기\n시작 화면의 「다른 기기에서 이어하기」나 설정의 「저장 파일 불러오기」를 눌러 내 파일을 골라요. 가장 최근에 받은 파일만 불러올 수 있어요. 받을 때와 불러올 때 인터넷이 필요해요.' },
  { id: 'cheat-warning-2026-12-18', title: "🍓 오류 제보 고마워요! 이상한 기록은 숨겼어요", publishedAt: '2026-12-18', pinned: true,
    body: "🍓 오류 제보, 정말 고마워요! 알려 준 친구 덕분에 고쳤어요.\n\n· 이상한 기록은 명예의 전당에서 숨겼어요.\n· 몰래 기록을 바꾸면 명예의 전당에 올라가지 않아요.\n· 열심히 모험한 친구들의 기록은 그대로 안전해요.\n\n이상한 점을 보면 「의견 보내기 → 오류 제보」로 알려 주세요." },
  { id: 'update-2026-12-14', title: "🔥 버닝타임 시작! 새 화면과 기부 칭호가 생겼어요", publishedAt: '2026-12-14', pinned: true,
    body: "모험가 여러분, 새 소식을 전해요!\n\n🔥 버닝타임 (매일)\n· 오전 10시~오후 2시: 열매(베리) 2배!\n· 오후 6시~8시: 경험치 2배!\n버닝타임에는 화면 위에 안내가 떠요. 몬스터·퀘스트·시합장 같은 보상이 2배가 되고, 친구와의 거래나 판매 대금은 2배가 아니에요.\n\n📱 폰 화면이 새로워졌어요\n· 아이콘을 새로 그리고 단추를 아래 독 한 줄로 모았어요. 장면을 덜 가려요.\n· 왼쪽 위 레벨 메달을 누르면 「내 성장」 창이 열려요. 경험치와 다음 레벨까지 남은 양을 볼 수 있어요.\n· 배움의 홀 같은 안쪽 장소에서 화면이 서로 겹치던 곳을 고쳤어요.\n\n🏅 기부 칭호\n· 기부를 모두 합쳐 5천만 베리 → 「나눔의 별빛」 칭호와 금빛 효과\n· 1억 베리 → 「융의 축복」 칭호와 황금 후광, 떨어지는 베리 꽃잎 (융에게 미안한 마음을 담아 만든 칭호예요)\n기부함에서 한 번에 낼 수 있는 베리도 늘었어요.\n\n▶ 입장 화면에서 「이어서 하기」 단추가 캐릭터 바로 아래로 옮겨졌어요.\n\n💌 베리숲은 여러분의 의견으로 계속 업데이트돼요. 보내 주신 의견 하나하나가 새 기능과 고침이 되고 있어요. 언제나 정말 고마워요! 앞으로도 「의견 보내기」로 아이디어와 오류를 들려주세요." },
  { id: 'sorry-hall-2026-12-14', title: "🙇 명예의 전당 기록을 잘못 지워서 미안해요", publishedAt: '2026-12-14', pinned: true,
    body: "명예의 전당에 시험용 기록이 잔뜩 올라와 있다는 제보를 받고 정리하다가, 실제로 레벨 2079까지 키운 융의 기록까지 함께 지워졌어요. 융 모험가, 정말 미안해요.\n\n융의 기록은 베리숲에 다시 들어와 잠깐 플레이하면 몇 분 안에 자동으로 다시 올라와요. 레벨과 베리는 그대로예요. 다시는 이런 일이 없도록, 지우기 전에 어떤 기록인지 꼭 확인하는 규칙을 만들었어요.\n\n미안한 마음을 담아 융의 이름을 딴 칭호 「융의 축복」을 만들었어요. 기부를 모두 합쳐 1억 베리를 채우면 얻을 수 있고, 황금 후광과 떨어지는 베리 꽃잎 효과가 함께 나와요.\n\n융은 베리숲을 처음부터 함께해 준 단골이에요. 앞으로도 같이 모험해요! 🍓\n\n오류 제보를 보내 준 친구도 고마워요! 베리숲은 여러분의 의견으로 업데이트되고, 그래서 늘 고마운 마음이에요." },
  { id: 'move-2027-01-01', title: '🏡 베리숲이 이사 가요! 저장 파일로 모험을 옮겨요', publishedAt: '2026-12-14', pinned: true,
    poster: { image: 'move-2027-01-01.webp', headline: '새 집으로 이사 가요!', sub: '새 주소는 yeontae.com/berryforest 예요. 저장 파일로 모험을 옮겨요.', stamp: '2027.1.1부터', cta: '알겠어요!',
      steps: [{ art: 'move-step1.webp', text: '저장 파일을 받아요' }, { art: 'move-step2.webp', text: '새 주소로 가요' }, { art: 'move-step3.webp', text: '파일을 불러와요' }] },
    body: '2027년 1월 1일부터 베리숲 새 집에서 만나요! 🍓\n새 주소는 yeontae.com/berryforest 예요. 지금 주소는 이번 학기까지만 열려요.\n\n새 집으로 기록이 저절로 옮겨지지 않아요. 저장 파일로 옮겨요.\n\n1. 지금 주소에서 설정을 열고 「저장 파일 내려받기」를 눌러요.\n2. 새 주소 yeontae.com/berryforest 로 가요.\n3. 시작 화면의 「다른 기기에서 이어하기」에서 「저장 파일 불러오기」를 누르고 받은 파일을 골라요.\n\n· 가장 최근에 받은 파일을 불러와요.\n· 받을 때와 불러올 때 인터넷이 필요해요.\n\n이미 아이디가 있는 친구는 새 주소에서 로그인해서 이어 해도 돼요.' },
  { id: 'feedback-thanks-2026-12-12', title: '💌 여러분의 의견, 이렇게 반영하고 있어요', publishedAt: '2026-12-12', pinned: true,
    poster: { image: 'feedback-thanks-2026-12-12.webp', headline: '의견 고마워요!', sub: '보내 준 이야기를 읽고 고친 것과 살펴보는 것을 알려요.', cta: '알겠어요!' },
    body: '🙏 고마워요\n“너무 재밌어요”, “동물들이 귀여워요”라는 말, 감사하다는 마음과 불편한 점 없이 잘 놀고 있다는 응원이 선생님께 큰 힘이 돼요!\n\n✅ 고쳤어요 / 확인하고 있어요\n여러 창을 열었을 때 이름·주식·베리가 옛 기록으로 돌아갈 수 있어, 오래된 창이 덮어쓰지 않게 고쳤어요. 시합장 쉬운 단계를 반복해 보상을 받던 문제도 고쳤고, 작은 기부함에는 한 번에 넣기 버튼을 더했어요.\n레벨이 안 오르거나 내려가 보임, 친구 추가가 안 됨, 화면 잘림은 아직 원인을 확인하고 있어요. 어느 화면에서 무엇을 하다 어떤 글이 나왔는지 우체통으로 알려 주세요. 기기·브라우저·시각도 도움이 돼요.\n별빛 원정은 배운 내용에 맞는 모험으로 준비할 방향을 살피고 있어요. 학년 때문에 막기보다, 아직 배우지 않은 나눗셈이 나와서 배울 내용을 먼저 안내하도록 바꿨어요.\n상점거리 오른쪽의 숲 체험(주스 가게·탐정 사무소·목수 공방)은 문을 닫았어요. 돈 공부는 새 게임 「베리 인생길」에서 이어 가요. 모아 둔 베리와 기록은 그대로 저장돼 있고, 베리 은행 예금·적금과 숲속 주식 거래소도 그대로 쓸 수 있어요.\n\n🔜 좋은 생각이에요, 나중에 생각해 볼게요\n세계 4와 큰 레이드, 6차 전직, 친구와 같이 싸우기, 더 예쁜 집 가구, 차원침공 이벤트, 닉네임 길이 의견도 읽었어요. 어떤 모습이 좋을지 차근차근 생각해 볼게요.\n\n🙅 이건 어려워요\n돌이나 베리를 그냥 많이 달라는 부탁은 들어줄 수 없어요. 문제를 풀며 차근차근 모으는 것이 베리숲의 규칙이니 함께 지켜 주세요.\n\n💌 우체통은 종류에 맞게 상황이나 좋았던 점을 구체적으로 적고, 같은 글과 이름·학교·반·전화번호는 쓰지 않아요.\n게임이 새롭게 좋아질 준비도 하고 있어요. 함께 모험해 줘서 고마워요!\n— 베리숲 운영자' },
  { id: 'save-help-2026-12-12', title: '🍓 내 모험 기록이 달라 보일 때 함께 확인해요', publishedAt: '2026-12-12', pinned: true,
    body: '모험가 여러분, 레벨이나 베리가 달라 보여 놀랐지요? 이름이나 주식이 예전처럼 보이거나 레벨 51에서 멈춘 것 같다는 이야기도 읽었어요. 🌿\n\n게임 기록은 이 기기·이 브라우저·이 접속 주소에 자동으로 저장되고, 오래된 창이 더 높은 레벨 기록을 덮어쓰지 못하도록 만들어져 있어요. 그래도 달라 보이면 먼저 하나씩 확인해 주세요.\n\n1. 같은 기기, 같은 브라우저, 같은 게임 주소인가요? 시크릿 창·다른 브라우저·다른 컴퓨터에서는 다른 기록이 열릴 수 있어요.\n2. 인터넷 연결을 확인해 주세요. 인터넷이 끊겨도 기기 자동 저장은 계속되지만 온라인 보관함과 랭킹은 연결이 필요해요. 랭킹의 최고 레벨과 지금 열린 기록은 다를 수 있어요.\n3. 게임 창을 여러 개 열었다면 기록을 파일로 보관하고 한 창만 열어 주세요. 다른 창에서 기록이 바뀌었다는 안내가 보이면 덮어쓰기를 멈춘 상태예요.\n4. 브라우저에서 사이트 데이터를 지우지 않았는지 확인해 주세요. 사이트 데이터를 지우면 이 브라우저의 자동 저장도 없어질 수 있어요.\n\n💾 저장과 백업은 오른쪽 위 ⚙ 「설정과 저장」에서 해요. 「저장 파일 내려받기」는 지금 기록을 파일로 보관하는 버튼이에요. 내려받기만 해서는 레벨이나 기록이 바뀌지 않아요. 저장 파일은 내 기록을 지켜 두는 용도예요. 파일 불러오기는 막았어요. 기록이 이상하게 바뀌었다면 「의견 보내기」로 알려 주세요.\n\n레벨 51이 마지막 레벨은 아니에요. 힌트를 보거나 쉬운 문제를 연습할 때는 베리와 경험치가 없는 경우가 있어요. 문제 위의 보상 안내도 확인해 주세요.\n\n계속 이상하면 「의견 보내기」로 날짜, 사용한 기기·브라우저, 어느 화면에서 무엇을 했는지 적어 주세요. 이름·학교·연락처나 비밀번호는 쓰지 않아도 돼요. 보내 주신 상황을 살펴볼게요.\n— 베리숲 운영자' },
  {id:'forest-update-2026-12-01',title:'🍓 수학 보상이 커지고, 숲속 주식 거래소가 열렸어요!',publishedAt:'2026-12-02',pinned:true,body:"모험가 여러분, 새로운 소식을 전해요!\n\n🗞 베리숲 아침신문\n공지판의 「우리 동네 소식통」에서 아침 9시에 나오는 새 신문을 읽어 보세요. 가게 소식과 가격의 변화를 함께 살펴보고, 기부 공동 목표와 짧은 수학 이야기도 만나요.\n\n🏦 차곡차곡 베리 은행\n상점거리 입구 가까이에 거래소와 은행이 생겼어요. 예금은 목돈을 한 번 맡기고 7일 뒤 원금과 총 3% 이자를 받아요. 적금은 같은 금액을 하루에 한 번씩 7번 모으면 총 5% 이자를 받아요. 이자는 연이율이 아니라 만기에 한 번 받는 총이자예요. 적금을 못 낸 날은 벌금 없이 기간만 늘어나고, 중간에 해지하면 원금만 돌려받아요.\n\n📚 수학을 풀면 더 쑥쑥!\n수학 문제로 받는 기본 경험치와 베리가 전보다 2배 늘었어요. 단원·연습 문제에서도 베리를 받아요. 내 학년과 난도에 맞는 문제를 힌트 없이 처음 맞히면 받아요. 틀리거나 힌트를 써도 가진 베리는 줄지 않아요.\n\n🌈 함께 모은 베리로 광장을 꾸며요!\n기부함에 2천만 베리가 모이면 반짝이는 꽃길이 생기고, 모두 5,000베리를 받을 수 있어요.\n3천만 베리가 모이면 무지개와 별이 생겨요! 모두 10,000베리와 ‘함께 빛낸 숲’ 칭호를 받아요.\n기부하지 않았어도 괜찮아요. 기부함에서 선물을 받아 주세요. 선물은 단계마다 한 번씩 받아요. 기부는 12월 25일까지 할 수 있고, 달성한 선물은 나중에 받아도 괜찮아요.\n\n🏡 숲속 가게의 주식을 사고팔아요!\n지도 → 상점거리 → 숲속 주식 거래소를 찾아보세요. 주식은 가게의 작은 조각을 사는 놀이예요.\n빵집·꽃가게·모험용품점의 꿈과 새 소식을 읽어 보세요. 가격은 아침 9시와 낮 1시에 가게 소식과 함께 바뀌어요. 그래프의 점을 누르면 그때 소식도 읽을 수 있어요. 산 가격보다 비싸게 팔면 베리가 늘고, 싸게 팔면 줄어요. 팔기 전 화면에서 얼마나 받는지 확인해 보세요.\n주식은 기다렸다가 팔아도 사라지지 않아요. 살 때 쓴 베리를 모두 합쳐 100만 베리까지 보유할 수 있어요. 실제 돈은 쓰지 않아요.\n\n오늘도 수학을 풀고, 친구들과 함께 숲을 가꾸어 주세요!\n— 베리숲 운영자"},

  { id: 'christmas-2026', title: '🎄 메리 크리스마스! 눈꽃 광장에 놀러 와요', publishedAt: '2026-11-26', pinned: true, christmas: true,
    body: '산타 모자와 빨간 목도리를 한 뽀짝이를 만나 보세요! 연태쌤과 호두도 크리스마스 차림으로 기다려요.\n\n커다란 트리와 선물 꾸러미, 반짝이는 전구, 사탕 지팡이 무늬 가로등을 찾아보세요. 수학숲 입구에서는 「메리 크리스마스」 간판이 반겨 줘요.\n\n겨울 장식은 2026년 12월 25일 밤 11시 59분까지 만날 수 있어요. 겨울 장식은 문제의 난도를 바꾸지 않아요. 최신 보상은 맨 위 새 소식을 읽어 주세요. 화면이 느리면 설정에서 「가벼운 화면」을 켜거나 「계절과 날씨 이벤트」를 꺼 주세요.' },
  {"id": "postbox-2026-11-23", "title": "📮 중앙광장에 「베리숲 우체통」이 생겼어요!", "publishedAt": "2026-11-23", "pinned": true, "body": "이제 베리숲을 만든 선생님께 편지를 보낼 수 있어요!\n\n📮 어디에 있나요?\n중앙광장 「운영자 소식」 공지판 오른쪽에 빨간 우체통이 있어요. 파랑새가 편지를 전해 줘요.\n\n✉ 이런 편지를 보내 주세요\n🐞 고장 났어요 — 이상하게 움직이거나 멈춘 곳\n💡 이렇게 바꿔 주세요 — 있으면 좋겠는 것, 바꾸고 싶은 것\n❤ 좋았어요 — 재미있었던 것, 고마운 마음\n\n🎁 하루 첫 편지를 보내면 편지 선물로 50베리를 받아요.\n\n🔒 약속해요\n편지에는 이름·학교·반·전화번호를 쓰지 마세요. 편지는 선생님께만 가고 친구들에게는 보이지 않아요. 보내기 전에 보호자와 함께 확인해 주세요."},
  {"id": "fishing-donation-2026-11-26", "title": "🎣 낚시터 보상이 늘고, 광장에 「작은 기부함」이 생겼어요!", "publishedAt": "2026-11-26", "pinned": true, "body": "🎣 연못 낚시터\n낚싯대를 던질 때마다 카드와 함께 베리도 낚여요. 보통 15 · 희귀 50 · 영웅 150 · 전설 800베리예요.\n열 번에 한 번쯤은 보물도 올라와요. 베리 주머니, 카드 조각, 달콤 베리물약 중 하나예요.\n보통·희귀·영웅 카드를 한 등급씩 모두 모으면 베리와 새 칭호를 받아요. 「연못 낚시꾼」, 「반짝 물결 낚시꾼」, 「수학자 낚시 명인」이에요.\n\n🍓 작은 기부함\n중앙광장 우체통 왼쪽에 작은 기부함이 생겼어요. 12월 25일 크리스마스까지만 열려요. 베리를 넣으면 모두가 넣은 베리가 한곳에 모여요.\n합계가 1만 · 10만 · 100만 · 1,000만 베리가 될 때마다 기부함 둘레가 하나씩 꾸며져요.\n2천만·3천만 달성 선물은 맨 위 새 소식에서 확인해 주세요.\n넣은 베리는 돌려받을 수 없으니 천천히 골라 주세요. 이름은 기록하지 않아요."},
  {"id":"workshop-2026-11-21","title":"⚗️ 수학 몬스터 보상 대폭 강화 & 물약 공방 오픈!","publishedAt":"2026-11-21","pinned":true,"body":"수학숲이 훨씬 든든해졌어요!\n\n🍓 수학 몬스터 보상 대폭 강화\n[12월 1일 변경: 아래 베리·경험치 수치는 이제 2배예요.]\n\n힌트 없이 맞힌 수학 몬스터 한 판마다 「내 레벨 × 4」베리를 더 받아요. 레벨 60이면 한 판에 +240베리, 레벨 200이면 +800베리, 레벨 500이면 +2,000베리예요. 여러 판짜리 몬스터는 판 수만큼 더 받아요.\n\n⚗️ 물약 공방 오픈\n상점거리 왼쪽 앞, 이끼 지붕의 작은 공방을 찾아보세요. 수학 정답 한 판마다 「지혜 구슬」이 1개 모여요(최대 60개). 구슬을 가마솥에 넣으면 베리 없이 물약을 만들 수 있어요.\n· 황금 베리물약·쑥쑥 경험물약·긴밤 베리차·별빛 집중물약은 이제 공방에서만 만들어요.\n· 물약 가게의 달콤 베리물약·포근 공부물약은 하루 3병까지 살 수 있어요.\n· 음식과 회복물약은 지금처럼 얼마든지 살 수 있어요.\n· 이미 가방에 있는 물약은 그대로 쓸 수 있어요.\n\n⚔ 사냥 보상 안내\n사냥터마다 하루 첫 100마리는 온전한 보상을 받고, 그 뒤에는 25%만 받아요. 다음 날이 되면 다시 100마리가 채워져요. 수학숲 보상은 줄지 않아요.\n\n사냥으로 힘을 키우고, 수학으로 물약을 만들어 더 멀리 모험해요! 🌳"},
  {id:'dawn-careers-2026-11-17',title:'✦ 5차 전직과 별노래 음유시인, 새벽서약 컬렉션',publishedAt:'2026-11-17',pinned:true,body:'수학숲에서 경험치를 듬뿍 모아 새로운 길을 열어요!\n\n[12월 1일 변경: 아래 기본 경험치는 이제 2배예요.]\n\n문제 경험치는 내 레벨에 비례해요. 레벨 100의 기본 문제는 400 XP, 레벨 200에서는 800 XP! 학년과 난도에 맞는 문제를 힌트 없이 처음 맞혔을 때의 기본값이며 장비와 문제 종류에 따라 달라져요. 틀리거나 힌트를 써도 가진 것은 줄지 않아요.\n\n모험학교에서 레벨 10·30·60·100·200에 실습을 마치고 1~5차 전직을 해요. 여섯 직업 모두 5차 전용 스킬을 배워요. 새 직업 별노래 음유시인은 하프의 음표와 꽃잎 화음으로 모험해요.\n\n상점거리에서 새벽서약 컬렉션을 만나요. 무기 3종, 옷 3종, 펫 2종, 탈것 2종을 3D로 미리 보고 살 수 있어요. 전직 비용은 없고 기존 전직·장비·학습 기록은 이어져요.'},
  {"id": "feedback-2026-11-16", "title": "🍓 여러분의 의견으로 넓어진 베리숲", "publishedAt": "2026-11-16", "pinned": true, "body": "보내 주신 의견을 반영했어요!\n\n🌱 모험학교: 정령술사와 경로로 여는 별길 연금술사, 레벨 100의 4차 전직과 새 스킬이 생겼어요. 무기는 +10, 공격 스킬은 +5까지 확정 강화해요.\n\n🌈 지도: 세계 3 「새벽의 세계수」에서 새 숲 세 곳과 세계수 수호자를 만나요. 세계 2의 마지막 지역을 마치고 레벨 600부터 들어가요.\n\n👋 친구: 지도에서 길드를 만들고 초대 코드로 만나요. 친구 대전은 두 친구가 같은 수학 문제 다섯 개를 푸는 시합이에요. 틀려도 가진 것은 그대로예요.\n\n🍓 베리: 일반 몬스터 100마리 이후 감액을 없앴어요. 칭호를 장착하면 사냥 효과가 생기고, 상점거리의 베리 풍차는 모험하며 베리를 더 모아 줘요.\n\n🛍️ 상점에 다녀와도 별빛 원정 진행이 남아요. 채팅 입력 후 이동을 다시 할 수 있고, 그래픽 화면이 끊길 때에는 기록을 보관하고 복구를 안내해요.\n\n모임 이름에는 실명·학교·연락처를 쓰지 말고, 모험을 옮기기 전에는 저장 파일을 보관해 주세요."},
  {id:'hall-party-2026-11-10',title:'🏆 명예의 전당과 수학숲 파티가 생겼어요!',publishedAt:'2026-11-10',body:'새로운 기능을 소개할게요.\n\n1. 🏆 명예의 전당\n친구들의 레벨 순위와 베리 순위를 볼 수 있어요. 중앙광장 「운영자 소식」 공지판 바로 옆에 있는 살구빛 곱슬털 강아지 뽀짝이에게 말을 걸면 열려요. 연태쌤 안내에서도 열 수 있어요.\n· 내 순위는 목록에 없어도 맨 위에 따로 보여요.\n· 내 이름이 안 보이면 숲이나 광장을 잠깐 돌아다닌 뒤 「새로고침」을 눌러 주세요.\n\n2. 🌳 수학숲 파티\n같은 학년·같은 숲·같은 단계에 있는 친구와 수학숲에서 저절로 만나요. 파티를 만들면 친구와 같은 문제를 함께 풀고 몬스터를 함께 물리칠 수 있어요. 보상은 한 번씩만 받아요.\n\n3. 🌟 더 높은 성장\n레벨 500·1000 칭호와 세계 2의 새 지역 네 곳이 열렸어요. 캐릭터 상태 창과 「할 일 카드만 숨기기」 설정도 생겼어요.\n\n※ 명예의 전당과 파티는 기본 주소(yangyeontae-blip.github.io/math)에서 쓸 수 있어요. 보조 주소도 곧 같은 버전으로 맞출게요.',pinned:true},
  {"id":"lag-help-2026-11-05","title":"🌿 게임이 느리거나 끊길 때 이렇게 해 보세요","publishedAt":"2026-11-05","body":"렉이 걸린다는 의견을 확인했어요. 화면이 끊기거나 조작이 늦게 반응한다면 아래 순서로 하나씩 해 보세요.\n\n1. 오른쪽 위 ⚙ 「설정과 저장」을 열어 「가벼운 화면」을 켜 주세요.\n2. 같은 설정에서 「계절과 날씨 이벤트」를 꺼 주세요.\n3. 광장에 친구가 많아 느리다면 오른쪽 위 「함께하는 광장」을 누르고 「혼자 다니기」를 선택해 보세요. 혼자서도 모험과 학습을 계속하고 저장할 수 있어요. 다시 만나고 싶을 때는 「친구들과 만나기」를 눌러 주세요.\n4. 사용하지 않는 브라우저 탭이나 앱을 닫아 주세요.\n5. 그래도 계속 느리면 ⚙ 설정에서 「저장 파일 내려받기」로 현재 모험을 보관한 뒤, 게임을 새로고침하거나 다시 열어 주세요.\n\n여전히 불편하다면 「의견 보내기」로 휴대폰·태블릿·PC 중 어떤 기기인지, 사용한 브라우저, 느려진 장소와 상황을 알려 주세요. 이름·학교·연락처는 적지 않아도 돼요. 보내주신 의견을 살펴보며 더 편안하게 모험할 수 있도록 개선하겠습니다.\n\n베리숲 운영자 드림","pinned":true},
  {id:'world-two-plan-2026-11-03',title:'🌌 여러분의 의견으로 준비하는 세계 2와 친구 모험',publishedAt:'2026-11-03',body:'의견 보내기를 검토한 결과 ‘세계 2의 지역 3곳 + 새 장비 12종 + 혼자 도전 가능한 보스 1종’를 추가하고, 이후에 서버를 만들어 친구들과 만날 수 있도록 하겠습니다.',pinned:true},
  {
    id: 'welcome-2026-10-24',
    title: '🌳 베리숲에 오신 모험가 여러분, 환영합니다!',
    publishedAt: '2026-10-24',
    body: '안녕하세요, 모험가 여러분! 베리숲 운영자입니다. 🍓\n\n베리숲에 찾아와 주셔서 정말 반갑습니다. 숲길을 따라 모험하고, 귀여운 펫과 친구가 되고, 나만의 마을도 꾸미며 즐거운 시간을 보내 주세요. 어려운 문제가 나와도 괜찮아요. 힌트를 보며 천천히, 여러분만의 속도로 모험하시면 됩니다.\n\n모험하다 불편했던 순간이 있었나요? 마음에 쏙 들었던 점이나 “이런 것도 있으면 좋겠어요!” 하는 아이디어도 들려주세요. 게임 화면의 「의견 보내기」를 눌러 편하게 남겨주시면 됩니다. 함께하시는 보호자님의 의견도 환영합니다.\n\n보내주신 이야기는 하나하나 소중히 살펴보고, 더 즐겁고 편안한 베리숲이 되도록 최대한 개선해 나가겠습니다. 의견을 적으실 때는 이름이나 학교, 연락처 같은 개인정보는 넣지 말아 주세요.\n\n여러분의 작은 한마디가 베리숲을 더 좋은 모험의 공간으로 만들어 줍니다. 오늘도 베리숲에서 즐거운 추억을 만들어 가세요!\n\n따뜻한 마음을 담아,\n베리숲 운영자 드림',
    pinned: true,
  },
  {
    id: 'notice-board-2026-10-18',
    title: '마을 공지판에 오신 것을 환영해요!',
    publishedAt: '2026-10-18',
    body: '이곳은 운영자가 베리숲의 새로운 소식과 이용 안내를 전하는 공지판이에요.\n\n글을 골라 운영자의 소식을 읽어 보세요. 모험을 떠나려면 공지판을 닫고 「지도 → 수학숲으로 모험하기」을 선택해 주세요.',
    pinned: true,
  },
];

export function sortedNotices(notices: readonly VillageNotice[] = VILLAGE_NOTICES): VillageNotice[] {
  // 같은 고정 여부·게시일이면 저장 도움말부터 읽도록 하고, 나머지는 기존 ID순을 유지해요.
  return [...notices].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.publishedAt.localeCompare(a.publishedAt)
    || Number(b.id === 'save-help-2026-12-12') - Number(a.id === 'save-help-2026-12-12') || a.id.localeCompare(b.id));
}

function text(value: string): string {
  return value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

const posterSrc = (file: string, base: string) => `${text(base)}art/notices/${text(file)}`;
/** 포스터 한 장. 글은 모두 코드로 얹어요(그림 속 글자 없음). */
export function noticePosterHtml(notice: VillageNotice, base = '/', opts: { cta?: boolean } = {}): string {
  const p = notice.poster; if (!p) return '';
  const steps = p.steps?.length ? `<ol class="poster-steps">${p.steps.map((st, k) => `<li><img src="${posterSrc(st.art, base)}" alt="" width="256" height="256" loading="lazy"><b>${k + 1}</b><span>${text(st.text)}</span></li>`).join('')}</ol>` : '';
  return `<section class="notice-poster" aria-labelledby="notice-title"><div class="poster-art"><img src="${posterSrc(p.image, base)}" alt="" width="960" height="700">${p.stamp ? `<span class="poster-stamp">${text(p.stamp)}</span>` : ''}<h3 id="notice-title" tabindex="-1" class="poster-headline">${text(p.headline)}</h3></div><p class="poster-ribbon">${text(p.sub)}</p>${steps}${opts.cta ? `<button class="primary wide poster-cta" id="poster-cta" type="button">${text(p.cta)}</button>` : ''}</section>`;
}

/** 첫 접속 팝업: 아직 안 본 고정 포스터 공지 중 가장 새 것(없으면 undefined). */
export function unseenPosterNotice(seen: readonly string[], notices: readonly VillageNotice[] = VILLAGE_NOTICES): VillageNotice | undefined {
  return sortedNotices(notices).find(n => n.poster && n.pinned && !n.christmas && !seen.includes(n.id));
}
export const NOTICE_SEEN_KEY = 'berry-forest-notice-seen-v1';
export function readSeenNotices(store: Pick<Storage, 'getItem'>): string[] {
  try { const v = JSON.parse(store.getItem(NOTICE_SEEN_KEY) ?? '[]'); return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(-60) : []; } catch { return []; }
}
export function markNoticeSeen(store: Pick<Storage, 'getItem' | 'setItem'>, id: string): void {
  try { const seen = readSeenNotices(store); if (!seen.includes(id)) store.setItem(NOTICE_SEEN_KEY, JSON.stringify([...seen, id].slice(-60))); } catch { /* 선택 기능이라 저장이 막혀도 괜찮아요. */ }
}

/** 포스터 아래 접힌 본문(시작 화면 소식 알약에서 써요). */
export function noticeMoreHtml(notice: VillageNotice): string {
  return `<details class="notice-more"><summary>자세히 보기</summary><p class="notice-body">${text(notice.body)}</p></details>`;
}

export function noticeListHtml(notices: readonly VillageNotice[] = VILLAGE_NOTICES, base = '/'): string {
  const list = sortedNotices(notices);
  return `<p class="notice-intro">운영자가 전하는 베리숲의 소식이에요.</p><div class="notice-list">${list.length ? list.map(n => `<button class="secondary notice-card${n.poster ? ' has-poster' : ''}" data-notice="${text(n.id)}"${n.christmas ? ' data-christmas-notice' : ''}${n.newYear ? ' data-new-year' : ''}>${n.poster ? `<img class="notice-thumb" src="${posterSrc(n.poster.image, base)}" alt="" width="72" height="54" loading="lazy">` : ''}<span>${n.pinned ? '<small class="notice-pin">📌 중요 공지</small>' : ''}<strong>${text(n.title)}</strong><time datetime="${text(n.publishedAt)}">${text(n.publishedAt)}</time></span><span aria-hidden="true">›</span></button>`).join('') : '<p class="notice-empty" role="status">아직 등록된 소식이 없어요.</p>'}</div>`;
}

export function noticeDetailHtml(notice: VillageNotice, base = '/'): string {
  if (notice.poster) {
    return `<article class="notice-article has-poster"${notice.christmas ? ' data-christmas-notice' : ''}${notice.newYear ? ' data-new-year' : ''}>${noticePosterHtml(notice, base)}<time datetime="${text(notice.publishedAt)}">${text(notice.publishedAt)}</time><details class="notice-more"><summary>자세히 보기</summary><p class="notice-body">${text(notice.body)}</p></details></article><button class="secondary wide" id="notice-back">← 공지 목록</button>`;
  }
  return `<article class="notice-article"${notice.christmas ? ' data-christmas-notice' : ''}${notice.newYear ? ' data-new-year' : ''} aria-labelledby="notice-title"><h3 id="notice-title" tabindex="-1">${text(notice.title)}</h3><time datetime="${text(notice.publishedAt)}">${text(notice.publishedAt)}</time><p class="notice-body">${text(notice.body)}</p></article><button class="secondary wide" id="notice-back">← 공지 목록</button>`;
}
