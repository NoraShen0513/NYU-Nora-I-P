/* Downloadable answer card; deliberately uses the participant's own words. */
async function downloadReceipt(){
 const p=state.last;if(!p)return;
 const canvas=document.createElement('canvas');canvas.width=1000;
 const ctx=canvas.getContext('2d'),q=qBy(p.qid);
 const wrap=(s,width,font)=>{ctx.font=font;let lines=[],line='';for(const char of s){if(ctx.measureText(line+char).width>width&&line){lines.push(line);line=char;}else line+=char;}if(line)lines.push(line);return lines;};
 const qlines=wrap(txt(q.q),840,'34px sans-serif'),lines=wrap(p.text||tr('一个被留意到的小发现。','One small thing, noticed.'),840,'30px sans-serif');
 canvas.height=820+qlines.length*48+lines.length*44;
 ctx.fillStyle='#f8f1df';ctx.fillRect(0,0,1000,canvas.height);
 ctx.strokeStyle='#365f7e';ctx.lineWidth=4;ctx.strokeRect(35,35,930,canvas.height-70);
 ctx.fillStyle='#365f7e';ctx.font='24px sans-serif';ctx.fillText('STORIES ON THE WAY',80,100);
 ctx.font='28px sans-serif';ctx.fillText(roleLabel(p.roleId),80,155);
 let y=220;ctx.fillStyle='#303b40';ctx.font='34px sans-serif';qlines.forEach(l=>{ctx.fillText(l,80,y);y+=48;});
 if(p.image){try{const img=new Image();img.crossOrigin='anonymous';img.src=p.image;await img.decode();const scale=Math.min(840/img.width,500/img.height);ctx.drawImage(img,80,y+20,img.width*scale,img.height*scale);}catch{ctx.font='24px sans-serif';ctx.fillText(tr('照片请在原页面另存。','Save the photo from the original page.'),80,y+90);}}
 y+=560;ctx.font='30px sans-serif';lines.forEach(l=>{ctx.fillText(l,80,y);y+=44;});
 ctx.fillStyle='#66716f';ctx.font='23px sans-serif';ctx.fillText(tr('谢谢你，今晚我有故事可以讲了。','Thank you. Tonight, I have a story to tell.'),80,y+60);
 ctx.font='19px sans-serif';ctx.fillText(p.scope==='shared'?tr('已分享至站点收集','Shared with the station'):tr('仅保存在本机','Saved on this device'),80,y+100);
 try{const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw new Error();const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='my-discovery.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
 catch{notice(tr('未能生成图片，可以截屏保存这张回答卡。','Could not export. Take a screenshot of your answer card.'));}
}
