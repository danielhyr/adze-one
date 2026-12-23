(function(){
  var form=document.getElementById('check'),out=document.getElementById('result'),miss=document.getElementById('missing');
  var next={
    'Audit':['Put a number on it.','List the customers who ordered less this year than last and add up the gap. The Quiet Accounts Finder does the sums.','/downloads/quiet-accounts-finder.xlsx','Download the Quiet Accounts Finder'],
    'Data':['Give each account one owner.','Start with your 50 biggest customers. Fix the owner, merge the duplicates, and leave the other fields for later.','/framework/#data','Read the Data step'],
    'Zero in':['Agree on one problem.','Ask each leader to write down this quarter\'s top revenue problem before your next meeting. Compare the answers, pick one, and name its owner.','/framework/#zero-in','Read the Zero in step'],
    'Engineer':['Hand reps a list.','Flag the open deals with no next step each Monday and send each rep theirs. The Monday Sweep workbook sorts them by rep.','/downloads/monday-sweep.xlsx','Download the Monday Sweep']
  };
  form.noValidate=true;
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var g={},order=[],first=null,left=0;
    [].forEach.call(form.querySelectorAll('fieldset'),function(f){
      var k=f.getAttribute('data-g'),c=f.querySelector('input:checked');
      if(!g[k]){g[k]=0;order.push(k)}
      f.classList.toggle('unanswered',!c);
      if(!c){left++;first=first||f}else g[k]+=+c.value;
    });
    if(first){miss.textContent=left+(left===1?' statement':' statements')+' left to score.';first.scrollIntoView({block:'center'});first.querySelector('input').focus({preventScroll:true});return}
    miss.textContent='';
    /* ties go to the earlier step, because the steps build on each other */
    var low=order.reduce(function(a,b){return g[b]<g[a]?b:a}),n=next[low],top=g[low]===15;
    out.innerHTML='<div class="ledger-head mono"><span>Your result</span><span>Average out of 5</span></div>'+order.map(function(k){
      return '<div class="meter"><b>'+k+'</b><i style="--v:'+(g[k]/15*100)+'%"></i><span>'+(g[k]/3).toFixed(1)+'</span></div>'}).join('')+
      (top?'<h3>Full marks.</h3><p>Your team has the basics running. Rerun this next quarter and see if it holds.</p>'
          :'<h3>Start with '+low+'. '+n[0]+'</h3><p>'+n[1]+'</p><p><a class="link" href="'+n[2]+'"'+(/xlsx$/.test(n[2])?' download':'')+'>'+n[3]+' →</a></p>');
    out.hidden=false;out.scrollIntoView({block:'center'});out.focus({preventScroll:true});
  });
})();
