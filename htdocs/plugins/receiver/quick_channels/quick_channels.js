/*
 * Plugin: quick_channels
 *
 * A simple panel of big buttons. Each button is one SDR profile. Create one
 * profile per frequency (with start_freq and start_mod) in Settings > SDR
 * devices, then press a button to switch to it.
 *
 * Optional settings (set in init.js before Plugins.load('quick_channels'),
 * in the object Plugins.quick_channels_config):
 *   profiles = ['Tower', 'Ground'];
 *     Only show profiles whose name contains one of these strings, in this
 *     order. If not set, all profiles are shown.
 *   simple_default = true;
 *     Start in simple mode when the user has no saved choice (default true).
 */

// CSS is injected from this file
Plugins.quick_channels.no_css = true;

Plugins.quick_channels.init = function () {
  var P = Plugins.quick_channels_config || {};
  var LS_KEY = 'quick_channels_simple';
  var profiles = [];

  var css = [
    '#quick-channels{position:fixed;left:0;right:0;bottom:0;z-index:150;display:flex;flex-wrap:wrap;gap:8px;',
    'padding:8px;background:rgba(0,0,0,.75);box-sizing:border-box;align-items:stretch}',
    '#quick-channels button{flex:1 1 140px;min-height:56px;font-size:20px;font-weight:bold;color:#fff;',
    'background:#444;border:2px solid #666;border-radius:8px;cursor:pointer;padding:6px 10px}',
    '#quick-channels button.qc-active{background:#1a7f37;border-color:#5fe08a}',
    '#quick-channels button.qc-mode{flex:0 0 auto;min-width:90px;font-size:14px;background:#335}',
    'body.quick-channels-simple #openwebrx-bookmarks-container,',
    // In simple mode the receiver panel stays, but only the volume and squelch
    // controls are shown (elements tagged qc-keep by keepVolumeSquelch below).
    'body.quick-channels-simple #openwebrx-panel-receiver .qc-hide{display:none !important}',
    'body.quick-channels-simple #openwebrx-panel-receiver .openwebrx-section.closed.qc-keep{max-height:none !important}',
    'body.quick-channels-simple #openwebrx-sdr-profiles-listbox{display:none !important}',
    // Keep the panels above the bar. --qc-bar-h is set
    // from the measured bar height (see updateBarHeight).
    '#openwebrx-panels-container-left,#openwebrx-panels-container-right{bottom:var(--qc-bar-h,0px) !important}',
    // Phones: one row, scroll sideways when the buttons do not fit.
    '@media (max-width:600px),(max-height:500px){',
    '#quick-channels{flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;',
    'touch-action:pan-x;overscroll-behavior-x:contain}',
    '#quick-channels button{flex:0 0 auto;min-width:110px;min-height:54px;font-size:18px;white-space:nowrap}',
    '#quick-channels button.qc-mode{min-width:80px}}'
  ].join('');
  $('<style>').text(css).appendTo(document.head);

  var $panel = $('<div id="quick-channels"></div>').appendTo('#webrx-page-container');

  function updateBarHeight() {
    var h = $panel.outerHeight() || 0;
    document.documentElement.style.setProperty('--qc-bar-h', h + 'px');
  }

  function isSimple() {
    if (!LS.has('quick_channels_simple'))
      return P.simple_default !== false;
    return LS.loadBool(LS_KEY);
  }

  // Tag the volume and squelch controls and their ancestors inside the
  // receiver panel with qc-keep, and every other sibling along the way with
  // qc-hide. The controls stay in place so the core code keeps working.
  function keepVolumeSquelch() {
    var $root = $('#openwebrx-panel-receiver');
    var keep = $root.find('.openwebrx-mute-button, #openwebrx-panel-volume, ' +
      '.openwebrx-squelch-auto, .openwebrx-squelch-slider');
    var $keep = keep.add(keep.parentsUntil($root));
    $keep.addClass('qc-keep');
    $keep.each(function () {
      $(this).siblings().not('.qc-keep').addClass('qc-hide');
    });
  }

  function applyMode() {
    $('body').toggleClass('quick-channels-simple', isSimple());
  }

  function visibleProfiles() {
    var list = profiles.map(function (p) { return { id: String(p.id), name: String(p.name) }; });
    if (!P.profiles || !P.profiles.length)
      return list;
    var out = [];
    P.profiles.forEach(function (sub) {
      list.forEach(function (p) {
        if (p.name.indexOf(sub) >= 0 && out.indexOf(p) < 0) out.push(p);
      });
    });
    return out;
  }

  function highlight() {
    var cur = (typeof currentprofile !== 'undefined') ? currentprofile.toString() : '';
    $panel.find('button.qc-profile').each(function () {
      $(this).toggleClass('qc-active', $(this).attr('data-id') === cur);
    });
  }

  function render() {
    $panel.empty();
    visibleProfiles().forEach(function (p) {
      var $b = $('<button type="button" class="qc-profile"></button>')
        .text(p.name).attr('data-id', p.id);
      $b.on('click', function () {
        $('#openwebrx-sdr-profiles-listbox').val(p.id);
        sdr_profile_changed();
      });
      $panel.append($b);
    });
    var $m = $('<button type="button" class="qc-mode"></button>');
    $m.text(isSimple() ? 'Full UI' : 'Simple UI');
    $m.on('click', function () {
      LS.save(LS_KEY, !isSimple());
      applyMode();
      $m.text(isSimple() ? 'Full UI' : 'Simple UI');
    });
    $panel.append($m);
    highlight();
    updateBarHeight();
  }

  $(document).on('server:profiles:after', function (e, data) {
    profiles = (data && data.value) || [];
    render();
  });
  $(document).on('server:config:after event:profile_changed', highlight);

  $(window).on('resize orientationchange', updateBarHeight);
  if (window.ResizeObserver)
    new ResizeObserver(updateBarHeight).observe($panel[0]);

  keepVolumeSquelch();
  applyMode();
  render();

  // return true to validate plugin load
  return true;
};
