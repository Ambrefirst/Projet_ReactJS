import React, { useState } from 'react';
import { Icon } from './Icons.jsx';
import Progress from 'antd/es/progress';

export function QuizPlayer({quiz,registration,attempt,action}) {
  const [index,setIndex]=useState(0), [answers,setAnswers]=useState({}), [busy,setBusy]=useState(false);
  const q=quiz.questions[index];
  if (attempt) return <div className="quiz-player"><div className="section-kicker">RÉSULTAT QCM</div><h3>Score · {attempt.score}/{attempt.max}</h3></div>;
  if (!q) return null;
  async function next() {
    if (index<quiz.questions.length-1) {setIndex(index+1);return;}
    setBusy(true);await action('attempt',{quizId:quiz.id,registrationId:registration,answers:quiz.questions.map((_,i) => answers[i])});setBusy(false);
  }
  return <section className="quiz-player">
    <div className="section-kicker">ÉVALUATION QCM</div>
    <Progress percent={Math.round((index+1)/quiz.questions.length*100)} showInfo={false} size="small" strokeColor="#3739d9"/>
    <small>Question {index+1} / {quiz.questions.length}</small><h3>{q.text}</h3>
    <div className="quiz-options">{q.options.map((option,i) => <label className={answers[index]===i?'selected':''} key={i}>
      <input type="radio" name={'answer-'+quiz.id+'-'+index} checked={answers[index]===i} onChange={() => setAnswers({...answers,[index]:i})}/>{option}</label>)}</div>
    <button disabled={answers[index]===undefined || busy} onClick={next}>{index===quiz.questions.length-1?'Voir mon score':'Suivant'} <Icon name="arrow" size={16}/></button>
  </section>;
}
