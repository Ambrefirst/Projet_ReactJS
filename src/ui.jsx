import React from 'react';

export const form = (handler,children) => <form onSubmit={e => {e.preventDefault(); handler(Object.fromEntries(new FormData(e.currentTarget)),e.currentTarget);}}>{children}</form>;
export const field = (label,name,type='text',value='',extra={}) => <label>{label}<input name={name} type={type} defaultValue={value} required {...extra}/></label>;
export const select = (label,name,options,value='',onChange) => <label>{label}<select name={name} defaultValue={value} required onChange={onChange}>{options.map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
export const submit = label => <button type="submit">{label}</button>;
export const card = (key,children) => <article className="card" key={key}>{children}</article>;
