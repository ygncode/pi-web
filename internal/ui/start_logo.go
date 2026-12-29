package ui

import (
	_ "embed"
	"html/template"
)

//go:embed embedded/styles/start-logo.css
var startLogoCSS string

// startLogoScript puts a message under the start logo when the app cannot start or
// takes long. The app's own code may be what is missing, so the translated texts are
// those that web/src/shared/start-logo.js stored on the last start, else English.
//
// Once the app is on the page it reports its own errors, and takes the logo away.
const startLogoScript = template.HTML(`<script>
(function(){
  var logo = document.getElementById('start-logo');
  var texts = {failed:'pi-web could not start',slow:'This takes longer than usual',hint:'Check the connection, then try again.',retry:'Try again'};
  try{ Object.assign(texts, JSON.parse(localStorage.getItem('pi-web-start-texts'))); }catch(e){}
  function say(state){
    if(!logo.isConnected || /failed|leaving/.test(logo.className)) return;
    logo.classList.remove('slow');
    logo.classList.add(state);
    var message = logo.querySelector('.start-logo-message');
    var title = document.createElement('strong');
    title.textContent = texts[state];
    var retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'btn-primary';
    retry.textContent = texts.retry;
    retry.onclick = function(){ location.reload(); };
    message.replaceChildren(title, texts.hint, document.createElement('br'), retry);
  }
  setTimeout(function(){ say('slow'); }, 10000);
  window.addEventListener('error', function(event){
    var root = document.getElementById('spa-root');
    var script = event.target !== window;
    if(script ? event.target.id === 'app-script' : root && !root.childElementCount) say('failed');
  }, true);
})();
</script>`)
