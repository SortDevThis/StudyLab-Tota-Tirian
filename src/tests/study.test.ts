import { describe, expect, it } from "vitest";
import { diagnosticIds, lessonById, lessons, questionById, questions } from "../data";
import { addAttempts, EXAM_DAY, fromAnswer, grade, initialProgress, makeExam, mastery, nextLesson, recentMistakes, reviewDue } from "../engines/study";

describe("Date și evaluare", ()=>{
  it("are peste 100 de întrebări distincte și legături interne coerente", ()=>{
    expect(questions.length).toBeGreaterThanOrEqual(100);
    expect(new Set(questions.map(q=>q.id)).size).toBe(questions.length);
    expect(new Set(questions.map(q=>q.prompt)).size).toBe(questions.length);
    expect(questions.every(q=>q.source&&q.explanation&&lessonById[q.concept])).toBe(true);
    expect(diagnosticIds.map(id=>questionById[id].chapter)).toContain("C4");
    const seen=new Set<string>();
    for(const lesson of lessons){expect(lesson.prereqs.every(id=>seen.has(id))).toBe(true);seen.add(lesson.id);}
  });
  it("acceptă virgula zecimală și respinge câmpuri goale sau unități în câmpul numeric", ()=>{
    expect(grade(questionById["pt1-02"],"26,32")).toBe(true);
    expect(grade(questionById["pt1-02"],"26,32°C")).toBe(false);
    expect(grade(questionById["pt1-02"],"")).toBe(false);
  });
  it("acceptă echivalentele și diferențele de diacritice", ()=>{
    expect(grade(questionById["ierarhie-03"],"Conducere numerica directa.")).toBe(true);
    expect(grade(questionById["pt1-03"],"Ts + 1")).toBe(true);
    expect(grade(questionById["sar-06"],"răspuns liber")).toBeNull();
  });
  it("evaluează ordonarea completă, independent de succesiunea afișării", ()=>{
    const q=questionById["fuzzy-01"];
    expect(grade(q,q.answer)).toBe(true);
    expect(grade(q,q.answer.split("~").reverse().join("~"))).toBe(false);
  });
  it("confirmă conceptul doar prin răspunsuri distincte și de tipuri diferite", ()=>{
    const mc=questionById["sar-01"];
    const numeric=questionById["sar-02"];
    const right=fromAnswer(mc,mc.answer,true,"quiz");
    const duplicate=addAttempts(initialProgress,[right,right]);
    expect(mastery(duplicate,"sar")).toBe("practicing");
    const confirmed=addAttempts(duplicate,[fromAnswer(numeric,numeric.answer,true,"quiz")]);
    expect(mastery(confirmed,"sar")).toBe("mastered");
    const weak=addAttempts(confirmed,[fromAnswer(numeric,"0",false,"quiz")]);
    expect(mastery(weak,"sar")).toBe("weak");
    expect(recentMistakes(addAttempts(weak,[fromAnswer(numeric,numeric.answer,true,"quiz")]))).toEqual([]);
  });
  it("parcurge prerechizitele înainte de a recomanda PID numeric", ()=>{
    expect(nextLesson(initialProgress).id).toBe("sar");
    const weak=addAttempts(initialProgress,[fromAnswer(questionById["digital-01"],"1",false,"diagnostic")]);
    expect(nextLesson(weak).id).toBe("sar");
  });
  it("generează trei examene cu acoperire pe capitole și exerciții obligatorii", ()=>{
    [8,12,18].forEach((size,i)=>{
      const exam=makeExam(i);
      expect(exam).toHaveLength(size);
      expect(new Set(exam.map(q=>q.id)).size).toBe(size);
      expect(new Set(exam.map(q=>q.chapter)).size).toBe(4);
      expect(exam.some(q=>q.kind==="num")).toBe(true);
      expect(exam.some(q=>q.diagram)).toBe(true);
    });
  });
  it("programează repetiția înainte de examen și grăbește cardurile dificile", ()=>{
    const now=EXAM_DAY-60*60_000;
    expect(reviewDue(0,now,null)).toBeLessThan(reviewDue(3,now,null));
    expect(reviewDue(3,now,null)).toBeLessThan(EXAM_DAY);
    expect(reviewDue(3,EXAM_DAY-3000,null)).toBeLessThanOrEqual(EXAM_DAY);
  });
});

