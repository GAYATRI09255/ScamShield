
(function(){
  function textOf(id){
    var el = document.getElementById(id);
    return el ? (el.textContent || '').trim() : '';
  }

  function updateClock(){
    var now = new Date();
    var timeEl = document.getElementById('liveClock');
    var dateEl = document.getElementById('liveDate');
    if(timeEl){
      timeEl.textContent = now.toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
    }
    if(dateEl){
      dateEl.textContent = now.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }).replace(/ /g, ' ').toUpperCase();
    }
  }

  function syncDashboardUI(){
    var binds = {
      level: textOf('hudLevel') || '1',
      levelName: textOf('hudLevelName') || 'Beginner',
      coins: textOf('hudCoins') || '0',
      xp: textOf('hudXp') || '0',
      iq: textOf('hudIq') || '50'
    };

    var progress = textOf('progressLabel');
    var match = progress.match(/(\d+)\s*\/\s*(\d+)/);
    binds.missionsDone = match ? match[1] : '0';
    binds.missionsTotal = match ? match[2] : '12';

    document.querySelectorAll('[data-bind]').forEach(function(node){
      var key = node.getAttribute('data-bind');
      if (binds[key] != null) node.textContent = binds[key];
    });

    var iq = parseInt((binds.iq || '0').replace(/[^\d]/g, ''), 10) || 0;
    var level = parseInt((binds.level || '1').replace(/[^\d]/g, ''), 10) || 1;

    document.querySelectorAll('[data-ring="iq"]').forEach(function(node){
      node.style.setProperty('--pct', Math.max(0.08, Math.min(1, iq / 100)));
    });

    document.querySelectorAll('[data-ring="level"]').forEach(function(node){
      node.style.setProperty('--pct', Math.max(0.08, Math.min(1, level / 6)));
    });
  }

  function wireUiButtons(){
    var certLaunch = document.getElementById('certLaunchBtn');
    if(certLaunch && !certLaunch.dataset.wired){
      certLaunch.dataset.wired = '1';
      certLaunch.addEventListener('click', function(){
        if (typeof renderCertificate === 'function' && typeof openOverlay === 'function') {
          renderCertificate();
          openOverlay('certOverlay');
        }
      });
    }

    var missionJump = document.getElementById('missionJumpBtn');
    if(missionJump && !missionJump.dataset.wired){
      missionJump.dataset.wired = '1';
      missionJump.addEventListener('click', function(){
        var grid = document.getElementById('grid');
        if(grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function(){
    updateClock();
    syncDashboardUI();
    wireUiButtons();
    setInterval(updateClock, 1000);
    setInterval(syncDashboardUI, 500);
  });
})();

