// 수확 문제: 그 아이 학년의 단원 문제를 그대로 가져와요(물약 공방과 같은 문제 만들기 함수).
import { generateCurriculumQuestion, generateReviewQuestion, type CurriculumQuestion } from './curriculum';
import { generateGradeQuestion, gradeRegions } from './grade-content';
import { hideAnswerInVisual } from './potion-workshop-math';
import { operationsForGrade, type CurriculumUnitId, type NewCurriculumUnitId, type Operation, type SchoolGrade } from './rules';

const GRADE3_UNITS: NewCurriculumUnitId[] = ['plane', 'lengthTime', 'fractionDecimal', 'circle', 'fraction', 'measurement', 'pictograph'];
const CALC = ['addition', 'subtraction', 'multiplication', 'division'];
const isCalc = (unit: CurriculumUnitId): unit is Operation => CALC.includes(unit);
/** 학년에서 배우는 단원들. 계산 복습 문제는 3학년 이하 범위라 4~6학년은 단원 문제만 내요. */
export function farmUnits(grade: SchoolGrade): CurriculumUnitId[] {
  if (grade === 3) return [...operationsForGrade(3), ...GRADE3_UNITS];
  const regions = gradeRegions(grade)!, own = [...regions.first, ...regions.second].map(r => r.id).filter(id => !isCalc(id));
  return grade <= 2 ? [...operationsForGrade(grade).filter(op => op === 'addition' || op === 'subtraction'), ...own] : own;
}
/** 집중 단원을 골라 두었으면 두 번에 한 번은 그 단원에서 내요. */
export function farmQuestion(grade: SchoolGrade, focus: 'all' | CurriculumUnitId = 'all', previous = '', random: () => number = Math.random): CurriculumQuestion {
  const units = farmUnits(grade), pick = (n: number) => Math.min(n - 1, Math.floor(random() * n));
  let question!: CurriculumQuestion;
  for (let i = 0; i < 6; i++) {
    const unit = focus !== 'all' && units.includes(focus) && random() < .5 ? focus : units[pick(units.length)];
    question = isCalc(unit) ? generateReviewQuestion(unit, random, grade) : grade === 3 ? generateCurriculumQuestion(unit, pick(8), random) : generateGradeQuestion(grade, unit, pick(8), random);
    if (question.prompt !== previous) break;
  }
  return hideAnswerInVisual(question);
}
