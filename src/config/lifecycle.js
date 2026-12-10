/* ==========================================================================
   LIFECYCLE & LAYOUT CONFIG
   --------------------------------------------------------------------------
   Lifecycle states label each card and decide which are shown, in the
   order listed here. States belong to *groups*; a group can be hidden by a
   preference, which hides its tabs. Adding a state is a data change only.

   tabLabel / tabIcon   text and icon on the tab
   tier   how a card is drawn: 'open', 'sketch' (an idea), 'shut' (resting)
   ========================================================================== */
(function (FP) {
  var C = (FP.config = FP.config || {});

  C.lifecycle = {
    'active':         { label: 'Open',          tabLabel: 'Active',         tabIcon: 'star',    group: 'open',     tier: 'open'   },
    'in-development': { label: 'Being built',   tabLabel: 'In Development', tabIcon: 'hammer',  group: 'open',     tier: 'open'   },
    'want-to-build':  { label: 'Want to build', tabLabel: 'Want To Build',  tabIcon: 'layers',  group: 'dreaming', tier: 'sketch' },
    'fun-ideas':      { label: 'Fun idea',      tabLabel: 'Fun Ideas',      tabIcon: 'bulb',    group: 'dreaming', tier: 'sketch' },
    'on-hold':        { label: 'On hold',       tabLabel: 'On Hold',        tabIcon: 'pause',   group: 'shelf',    tier: 'shut'   },
    'archived':       { label: 'Archived',      tabLabel: 'Archived',       tabIcon: 'archive', group: 'shelf',    tier: 'shut'   }
  };

  // `pref` names the preference that shows/hides a group's tabs (null = always).
  C.groups = [
    { id: 'open',     title: 'Step inside',   note: '',pref: null },
    { id: 'dreaming', title: 'Down the road', note: 'Not built yet, only on the horizon.',      pref: 'showPlanned' },
    { id: 'shelf',    title: 'On the shelf',  note: 'Resting, not forgotten.',                  pref: 'showShelf' }
  ];
})((window.FrontPorch = window.FrontPorch || {}));
