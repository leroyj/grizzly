export interface MoveBehavior {
  move?(positionX: number, positionY: number): [number, number];
}

export class MoveNot implements MoveBehavior {
  move(positionX: number, positionY: number): [number, number] {
    //Nada
    return [positionX, positionY];
  }
}
export class MoveRightLeft implements MoveBehavior {
  direction: number = 1;
  move(positionX: number, positionY: number): [number, number] {
    if (positionX < 550 || positionX > 775) {
      this.direction *= -1;
    }
    return [positionX - 2 * this.direction, positionY];
  }
}
export class MoveByBounce implements MoveBehavior {
  direction: number = 1;
  range = 0;
  move(positionX: number, positionY: number): [number, number] {
    if (this.range < 0 || this.range > 11) {
      this.direction *= -1;
    }
    this.range += this.direction;
    return [positionX, positionY + 2 * this.direction];
  }
}

export class MoveByBounceRightLeft implements MoveBehavior {
  directionX: number = 1;
  rangeX = 5;
  directionY: number = 1;
  rangeY = 3;
  move(positionX: number, positionY: number): [number, number] {
    if (this.rangeX < 0 || this.rangeX > 61) {
      this.directionX *= -1;
    }
    this.rangeX += this.directionX;
    if (this.rangeY < 0 || this.rangeY > 11) {
      this.directionY *= -1;
    }
    this.rangeY += this.directionY;
    return [
      positionX + Math.abs(this.directionX) * this.directionX,
      positionY + 2 * this.directionY,
    ];
  }
}

export class MoveFromRightToleft implements MoveBehavior {
  move(positionX: number, positionY: number): [number, number] {
    return [positionX - 1, positionY];
  }
}

/** Blow a decoration left with the wind while it falls, then loop it. */
export class MoveWind implements MoveBehavior {
  move(positionX: number, positionY: number): [number, number] {
    const nextX = positionX - 1;
    const nextY = positionY + 1;
    return [nextX < -32 ? 800 : nextX, nextY > 620 ? -60 : nextY];
  }
}

export class MoveFromTopToGround implements MoveBehavior {
  directionX: number = 1;
  rangeX = 0;
  move(positionX: number, positionY: number): [number, number] {
    if (positionY < 500) {
      positionY += 0.5;
      if (this.rangeX < -1 || this.rangeX > 1) {
        this.directionX *= -1;
      }
      this.rangeX += this.directionX * 0.1;
      positionX += this.rangeX;
    }
    return [positionX, positionY];
  }
}

/**
 * Registry of available move behaviors, keyed by the name used in level JSON.
 * Using a Map avoids prototype-key lookups (e.g. "__proto__", "toString")
 * resolving to inherited object members.
 */
const moveBehaviorFactories = new Map<string, () => MoveBehavior>([
  ['MoveNot', () => new MoveNot()],
  ['MoveRightLeft', () => new MoveRightLeft()],
  ['MoveByBounce', () => new MoveByBounce()],
  ['MoveByBounceRightLeft', () => new MoveByBounceRightLeft()],
  ['MoveFromRightToleft', () => new MoveFromRightToleft()],
  ['MoveFromTopToGround', () => new MoveFromTopToGround()],
  ['MoveWind', () => new MoveWind()],
]);

export function createMoveBehavior(name: string): MoveBehavior {
  const factory = moveBehaviorFactories.get(name);
  if (!factory) {
    throw new Error(
      `[MoveBehavior] Unknown move behavior '${name}'. Known behaviors: ${[...moveBehaviorFactories.keys()].join(', ')}`,
    );
  }
  return factory();
}

export function hasMoveBehavior(name: string): boolean {
  return moveBehaviorFactories.has(name);
}
