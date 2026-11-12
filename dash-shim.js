/* Minimal stand-in for the dash runtime: loads CSVs, runs calcs, binds draws to [data-draw] elements. */
window.dash=(()=>{
  const store={},draws={},calcs=[];
  const els=n=>[...document.querySelectorAll('[data-draw="'+n+'"]')];
  const run=n=>{const f=draws[n];if(f)els(n).forEach(e=>{try{f(e)}catch(err){console.error(n,err)}})};
  const api={
    data:n=>store[n]||{status:'loading',data:[],columns:[]},
    draw(n,fn){if(fn){draws[n]=fn;if(api.ready)run(n)}else run(n)},
    calc(n,o){calcs.push({name:n,o})},
    start(){
      const load=n=>d3.csv('data/'+n+'.csv').then(r=>{store[n]={status:'ok',data:r,columns:r.columns}});
      return Promise.all(['transactions','kpi','stock'].map(load)).then(()=>{
        let left=calcs.slice(),guard=0;
        while(left.length&&guard++<50){
          left=left.filter(c=>{
            if(!c.o.inputs.every(i=>store[i]&&store[i].status==='ok'))return true;
            const rows=c.o.fn(...c.o.inputs.map(i=>store[i].data));
            store[c.name]={status:'ok',data:rows,columns:rows.length?Object.keys(rows[0]):[]};
            return false;
          });
        }
        api.ready=true;
        Object.keys(draws).forEach(run);
      }).catch(e=>{console.error(e);document.body.insertAdjacentHTML('afterbegin','<p style="padding:20px;color:#990000">Failed to load data files.</p>')});
    }
  };
  return api;
})();
