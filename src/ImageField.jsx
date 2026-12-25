import React, { useState } from 'react';

export function ImageField({label='Image',value,onChange}) {
  const [error,setError]=useState('');
  async function pick(e) {
    const file=e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {setError('Choisissez une image.');return;}
    try {
      const bitmap=await createImageBitmap(file);
      const ratio=Math.min(1,800/Math.max(bitmap.width,bitmap.height));
      const canvas=document.createElement('canvas');
      canvas.width=Math.round(bitmap.width*ratio);canvas.height=Math.round(bitmap.height*ratio);
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
      onChange(canvas.toDataURL('image/jpeg',0.78));setError('');
    } catch {setError('Image illisible.');}
  }
  return <div className="image-field">{value && <img src={value} alt="Aperçu"/>}
    <label>{label}<input type="file" accept="image/*" onChange={pick}/></label>
    {error && <p className="alert error">{error}</p>}</div>;
}
