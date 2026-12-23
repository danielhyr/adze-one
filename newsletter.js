/* Newsletter signup. Put <div data-newsletter></div> on a page and link
   newsletter.css and this file. Nothing shows until FORM_ID and ADDRESS are set. */
(function(){
  var FORM_ID='10373276';   /* number of the form in Kit */
  var ADDRESS='1702-21 Hillcrest Ave, North York, ON M2N 7K2, Canada';   /* mailing address: Canadian anti-spam rules want it where consent is asked */
  var NAME='No Lead Left';
  var CONTACT='hello@adze.one';

  var slots=document.querySelectorAll('[data-newsletter]');
  if(!FORM_ID||!ADDRESS||!slots.length)return;
  var endpoint='https://app.kit.com/forms/'+FORM_ID+'/subscriptions';

  [].forEach.call(slots,function(slot,i){
    var id='nl-email-'+i;
    slot.className+=' nl';
    slot.innerHTML=
      '<div class="nl-copy"><h3></h3>'+
      '<p>The Adze <span class="one">One</span> newsletter. Notes on GTM engineering and RevOps, sent to your inbox.</p></div>'+
      '<div class="nl-action"><form novalidate>'+
      '<label class="mono" for="'+id+'">Email</label>'+
      '<div class="nl-row"><input id="'+id+'" type="email" name="email_address" autocomplete="email" inputmode="email" placeholder="you@company.com" required aria-describedby="'+id+'-msg">'+
      '<input class="nl-trap" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">'+
      '<button class="btn ink" type="submit">Subscribe</button></div></form>'+
      '<p class="nl-msg" id="'+id+'-msg" role="status"></p>'+
      '<p class="nl-legal"></p>'+
      /* Kit's free plan keeps its credit on forms; remove this line on a paid plan */
      '<p class="nl-kit"><a href="https://kit.com" target="_blank" rel="noopener">Built with Kit</a></p></div>';
    slot.querySelector('h3').textContent=NAME;
    slot.querySelector('.nl-legal').textContent=
      'By subscribing you agree to get the '+NAME+' newsletter by email from Adze One, '+ADDRESS+', '+CONTACT+'. Unsubscribe any time.';

    var form=slot.querySelector('form'),input=form.elements.email_address,button=form.querySelector('button'),msg=slot.querySelector('.nl-msg');
    function say(text,bad){
      msg.textContent=text;
      msg.classList.toggle('bad',!!bad);
      if(bad)input.setAttribute('aria-invalid','true');else input.removeAttribute('aria-invalid');
    }
    function failed(){say('That didn\u2019t go through. Try again, or email '+CONTACT+'.',true)}

    form.addEventListener('submit',function(e){
      e.preventDefault();
      if(form.elements.website.value)return;
      input.value=input.value.trim();
      if(!input.value||!input.checkValidity()){say('Enter a full email address, like you@company.com.',true);input.focus();return}
      say('');button.disabled=true;button.textContent='Subscribing\u2026';
      fetch(endpoint,{method:'POST',headers:{'Accept':'application/json','Content-Type':'application/json'},body:JSON.stringify({email_address:input.value})})
        .then(function(r){return r.json()})
        .then(function(d){
          if(d.status==='success'){form.hidden=true;say('You\u2019re subscribed. The next issue goes to '+input.value+'.');return}
          /* Kit sends signups it suspects are bots to a check page */
          if(d.status==='quarantined'&&/^https:\/\/([a-z0-9-]+\.)*(kit|convertkit)\.com\//.test(d.url||'')){location.href=d.url;return}
          failed();
        })
        .catch(failed)
        .then(function(){button.disabled=false;button.textContent='Subscribe'});
    });
  });
})();
