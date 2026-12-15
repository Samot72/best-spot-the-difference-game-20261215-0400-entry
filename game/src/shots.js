// Screenshot scenes: each stages a genuine mid-hunt state through the same
// state the rules use — some differences ringed, several still unfound, the
// remaining counter live — so a shot is what a real hunt looks like.
export function stageShot(name, state, startLevel) {
  const plan = {
    market: { level: 0, found: ['moon', 'lantern', 'cat'], score: 375, time: 132, combo: 3, toast: 'Found: the crate cat wandered off  (+150) — 5 remain' },
    harbor: { level: 1, found: ['flag', 'sail', 'buoy', 'boatname'], score: 1150, time: 118, combo: 2, toast: 'Found: the boat was renamed  (+125) — 5 remain' },
    garden: { level: 2, found: ['blossom', 'teapot', 'koi', 'sign'], score: 1900, time: 154, combo: 4, toast: 'Found: the hanging sign flipped  (+175) — 6 remain', hint: 'cups' },
    clear: { level: 0, found: 'all', score: 1475, time: 74, combo: 8, screen: 'clear' },
  }[name] || { level: 0, found: ['moon', 'lantern', 'cat'], score: 375, time: 132, combo: 3 };
  startLevel(plan.level, true);
  state.score = plan.score;
  state.timeLeft = plan.time;
  state.combo = plan.combo;
  const ids = plan.found === 'all' ? state.level.differences.map((d) => d.id) : plan.found;
  for (const id of ids) state.found.add(id);
  state.popId = ids[ids.length - 1];
  state.popT = 0.2;
  if (plan.hint) {
    const d = state.level.differences.find((x) => x.id === plan.hint);
    state.hintMark = { x: d.x, y: d.y };
    state.hintT = 1.7;
    state.hints -= 1;
  }
  if (plan.toast) { state.toast = plan.toast; state.toastT = 2.6; } else { state.toast = ''; state.toastT = 0; }
  if (plan.screen === 'clear') {
    state.lastBonus = Math.ceil(state.timeLeft) * 5;
    state.screen = 'clear';
  }
}
