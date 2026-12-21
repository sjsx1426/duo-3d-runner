/**
 * Live rolling Mission / Task deck that keeps players hooked with continuous
 * in-run objectives, rewards bonus coins, and cycles endlessly with scaling goals.
 */
export class MissionManager {
  constructor() {
    this.cycle = 1;
    this.missionIndex = 0;
    this.completedCount = 0;
    this.currentProgress = 0;
    this._lastDistanceMark = 0;
    this._countedCarObj = null;

    this._templates = [
      {
        id: 'collect_coins',
        event: 'coins',
        label: (t) => `Collect ${t} Gold Coins`,
        baseTarget: 25,
        stepTarget: 15,
        rewardCoins: 150,
      },
      {
        id: 'run_distance',
        event: 'distance',
        label: (t) => `Sprint ${t}m`,
        baseTarget: 250,
        stepTarget: 150,
        rewardCoins: 150,
      },
      {
        id: 'roof_cars',
        event: 'carRoof',
        label: (t) => `Jump onto ${t} Sports Cars`,
        baseTarget: 3,
        stepTarget: 2,
        rewardCoins: 180,
      },
      {
        id: 'use_gear',
        event: 'gear',
        label: () => 'Use Jetpack or Skates',
        baseTarget: 1,
        stepTarget: 1,
        rewardCoins: 150,
      },
      {
        id: 'pick_powerups',
        event: 'powerup',
        label: (t) => `Collect ${t} Power-Ups`,
        baseTarget: 2,
        stepTarget: 1,
        rewardCoins: 200,
      },
    ];
  }

  reset() {
    this.cycle = 1;
    this.missionIndex = 0;
    this.completedCount = 0;
    this.currentProgress = 0;
    this._lastDistanceMark = 0;
    this._countedCarObj = null;
  }

  getActiveMission() {
    const tpl = this._templates[this.missionIndex % this._templates.length];
    const target = tpl.baseTarget + (this.cycle - 1) * tpl.stepTarget;
    const rewardCoins = tpl.rewardCoins + (this.cycle - 1) * 50;
    const current = Math.min(target, Math.floor(this.currentProgress));
    return {
      id: tpl.id,
      event: tpl.event,
      title: tpl.label(target),
      current,
      target,
      rewardCoins,
      progressRatio: Math.max(0, Math.min(1, current / Math.max(1, target))),
    };
  }

  /**
   * Advances progress for the matching active mission event.
   * @param {'coins'|'distance'|'carRoof'|'gear'|'powerup'} eventType
   * @param {number} [amount=1]
   * @param {object|null} [refObj=null] Optional reference object (e.g. car obstacle) to avoid double-counting per car
   * @returns {{ completed: boolean, rewardCoins: number, completedTitle: string, active: object }}
   */
  recordEvent(eventType, amount = 1, refObj = null) {
    const mission = this.getActiveMission();
    if (mission.event !== eventType) {
      if (eventType === 'distance') {
        this._lastDistanceMark = amount;
      }
      return { completed: false, rewardCoins: 0, completedTitle: '', active: mission };
    }

    if (eventType === 'distance') {
      const delta = Math.max(0, amount - this._lastDistanceMark);
      this._lastDistanceMark = amount;
      this.currentProgress += delta;
    } else if (eventType === 'carRoof') {
      if (refObj && this._countedCarObj === refObj) {
        return { completed: false, rewardCoins: 0, completedTitle: '', active: mission };
      }
      this._countedCarObj = refObj;
      this.currentProgress += Math.max(1, amount);
    } else {
      this.currentProgress += Math.max(0, amount);
    }

    if (this.currentProgress >= mission.target) {
      const completedTitle = mission.title;
      const rewardCoins = mission.rewardCoins;
      this.completedCount += 1;
      this.missionIndex += 1;
      if (this.missionIndex >= this._templates.length) {
        this.missionIndex = 0;
        this.cycle += 1;
      }
      this.currentProgress = 0;
      this._countedCarObj = null;
      return {
        completed: true,
        rewardCoins,
        completedTitle,
        active: this.getActiveMission(),
      };
    }

    return {
      completed: false,
      rewardCoins: 0,
      completedTitle: '',
      active: this.getActiveMission(),
    };
  }
}

export default MissionManager;
