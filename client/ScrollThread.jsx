import React, {useEffect, useRef} from 'react';

// All node measurements happen here on resize. Scrolling only advances a stroke.
export default function ScrollThread({lang, elder}) {
  const ref = useRef(null);
  useEffect(()=>{
    const svg=ref.current, main=svg.parentElement;
    const knot=main.querySelector('.dori-knot'), slip=main.querySelector('#details');
    const programme=main.querySelector('#programme'), venue=main.querySelector('#venue');
    if (!knot || !slip || !programme || !venue) return;
    const foreground=svg.querySelector('.thread-ink');
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    let scrollFrame=0, sizeFrame=0, start=0, span=1;

    function paint() {
      scrollFrame=0;
      const progress=motion.matches ? 1 : Math.max(0,Math.min(1,(window.scrollY+window.innerHeight*.78-start)/span));
      foreground.style.strokeDashoffset=String(1-progress);
    }
    function scroll() {
      if (!scrollFrame && !motion.matches) scrollFrame=requestAnimationFrame(paint);
    }
    function measure() {
      sizeFrame=0;
      const frame=main.getBoundingClientRect(), marker=knot.getBoundingClientRect();
      const paper=slip.getBoundingClientRect(), events=programme.getBoundingClientRect(), end=venue.getBoundingClientRect();
      const leaf=main.querySelector('.open-folio').getBoundingClientRect();
      if (!frame.height || !leaf.width) return;
      const gutter=leaf.left-frame.left;
      const x=gutter>36 ? gutter-22 : Math.max(4,gutter*.5);
      const beginX=marker.left-frame.left+6, beginY=marker.top-frame.top+marker.height*.56;
      const slipY=paper.top-frame.top+paper.height*.62, listY=events.top-frame.top+20;
      const endY=end.bottom-frame.top+13, endX=end.left-frame.left+Math.min(100,end.width*.2);
      const bend=Math.min(14,x*.45);
      const path='M '+beginX+' '+beginY+' C '+(beginX-(beginX-x)*.45)+' '+beginY+' '+x+' '+beginY+' '+x+' '+(beginY+26)
        +' C '+x+' '+(beginY+58)+' '+(x+bend)+' '+(slipY-32)+' '+x+' '+slipY
        +' S '+(x-bend)+' '+(listY-24)+' '+x+' '+listY
        +' C '+(x+bend)+' '+(listY+86)+' '+x+' '+(endY-90)+' '+x+' '+(endY-24)
        +' Q '+x+' '+endY+' '+(x+24)+' '+endY+' T '+endX+' '+endY;
      svg.querySelectorAll('path.thread-line').forEach(line=>line.setAttribute('d',path));
      const stops=[[x,slipY],[x,listY],[endX,endY]];
      svg.querySelectorAll('.thread-bud').forEach((node,i)=>node.setAttribute('transform','translate('+stops[i][0]+' '+stops[i][1]+')'));
      start=frame.top+window.scrollY+beginY;
      span=Math.max(1,endY-beginY);
      svg.style.visibility='visible';
      paint();
    }
    function resize() {
      if (!sizeFrame) sizeFrame=requestAnimationFrame(measure);
    }
    const observer=window.ResizeObserver ? new ResizeObserver(resize) : null;
    [main,knot,slip,programme,venue].forEach(node=>observer?.observe(node));
    window.addEventListener('resize',resize);
    window.addEventListener('scroll',scroll,{passive:true});
    motion.addEventListener?.('change',paint);
    document.fonts?.ready?.then(resize);
    measure();
    return ()=>{
      observer?.disconnect();
      window.removeEventListener('resize',resize);
      window.removeEventListener('scroll',scroll);
      motion.removeEventListener?.('change',paint);
      cancelAnimationFrame(sizeFrame);
      cancelAnimationFrame(scrollFrame);
    };
  },[lang, elder]);
  return <svg ref={ref} className="scroll-thread" aria-hidden="true" fill="none">
    <path className="thread-line" stroke="#b99b66" strokeWidth=".9"/>
    <path className="thread-line thread-ink" stroke="#a34d36" strokeWidth="1.15" pathLength="1" strokeDasharray="1"/>
    {[0,1,2].map(i=><g className="thread-bud" key={i}>
      <path d="M0-4C1-5 2-4 2-2C5-2 5 1 2 2C2 5-1 5-2 2C-5 1-4-2-2-2C-2-4-1-5 0-4Z" fill="#b97d3c"/>
      <circle r="1.15" fill="#7c412e"/>
    </g>)}
  </svg>;
}
