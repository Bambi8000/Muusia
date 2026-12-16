// Help and Learn build the same editable graphs. Wires specify the earlier
// node index, the destination pin and optionally a source pin (default 0).
export function studyExamples(series,lessons) {
  return lessons.map(([key,title,desc,steps,nodeLabel])=>({
    ...(nodeLabel ? {nodeLabel} : {}),
    key, name:series+" · "+title, title, desc, frames:24, canvas:{W:210,H:160},
    make(defaults) {
      const edges=[];
      const nodes=steps.map(([type,params,wires=[],motion],i)=>{
        const id=9001+i;
        for (const [source,toPort,fromPort=0] of wires)
          edges.push({id:"e"+(9101+edges.length),from:9001+source,fromPort,to:id,toPort});
        const [key,from,to,curve]=motion||[];
        return {id,type,x:35+(i===steps.length-1 && i ? 350 : 0),y:24+(i<steps.length-1 ? 540*i : 0),
          params:{...defaults(type),...params},
          ...(motion?{motion:{key,from,to,curve,cycles:1,phase:0}}:{})};
      });
      return {nodes,edges,outputId:nodes.at(-1).id};
    },
  }));
}
