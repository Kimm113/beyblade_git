/* Burger nav toggle shared across pages */
(function(){
  function init(){
    var wrapper = document.querySelector('.nav-wrapper');
    if(!wrapper) return;

    // If toggle already exists, don't add again
    if(wrapper.querySelector('[data-nav-toggle]')) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-toggle';
    btn.setAttribute('data-nav-toggle','');
    btn.setAttribute('aria-label','Toggle navigation');
    btn.textContent = '☰';

    // Insert toggle at start of wrapper
    wrapper.insertBefore(btn, wrapper.firstChild);

    // Create mobile menu container (clone links)
    var ul = wrapper.querySelector('.nav-menu') || wrapper.querySelector('.nav-links');
    if(ul){
      var mobile = document.createElement('ul');
      mobile.className = 'nav-menu nav-links-mobile';
      Array.from(ul.children).forEach(function(li){
        mobile.appendChild(li.cloneNode(true));
      });
      
      var navbar = wrapper.querySelector('.navbar');
      if(navbar) {
        navbar.appendChild(mobile);
      } else {
        wrapper.appendChild(mobile);
      }
    }

    btn.addEventListener('click', function(e){
      e.stopPropagation();
      wrapper.classList.toggle('open');
    });

    document.addEventListener('click', function(e){
      if(!wrapper.contains(e.target)) wrapper.classList.remove('open');
    });
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();