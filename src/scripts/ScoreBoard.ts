import { GAME_HEIGHT, GAME_WIDTH, STARTING_LIVES } from './config';
import { formatScore } from './formatting';
import { logger } from './logger';

export class ScoreBoard {
  private score: number;
  private remainingAmmunitions: number;
  private levelName: string;
  private messageDisplayed: string;
  private lives: number;
  private hint: string;
  private wind: number;

  constructor(score: number) {
    this.score = score;
    this.remainingAmmunitions = 99;
    this.levelName = 'Ready?';
    this.messageDisplayed = '';
    this.lives = STARTING_LIVES;
    this.hint = '';
    this.wind = 0;
  }

  getScore(): number {
    return this.score;
  }

  addPoints(points: number) {
    return (this.score += points);
  }

  setlevelName(levelName: string) {
    this.levelName = levelName;
  }

  setRemainingAmmunition(throwAmmunition: number) {
    this.remainingAmmunitions = throwAmmunition;
  }

  setLives(lives: number) {
    this.lives = lives;
  }

  setWind(wind: number) {
    this.wind = wind;
  }

  setHint(hint: string) {
    this.hint = hint;
  }

  private setMessageDisplayed(messageDisplayed: string) {
    logger.debug('Set Message Displayed to : ' + messageDisplayed);
    this.messageDisplayed = messageDisplayed;
  }

  resetMessageDisplayed() {
    logger.debug('[ScoreBoard] Cleaning up Message Displayed');
    this.messageDisplayed = '';
  }

  displayReadyToStart() {
    this.setMessageDisplayed('Press ⏎ to start!');
    logger.debug('-> READY TO START! <-');
  }

  /**
   * Only updates the message. The owning GameEnvironment redraws the shared
   * canvas afterwards (including on the last level, when "Game Over" replaces
   * the level-completed banner).
   */
  displayGameOver() {
    this.setMessageDisplayed('❤️ Game Over ❤️');
    logger.debug('-> GAME OVER! <-');
  }

  displayLevelCompleted() {
    this.setMessageDisplayed(this.levelName + ' Completed!');
    logger.debug('-=< ' + this.levelName + ' Completed! >=-');
  }

  displayLevelFailed(message: string) {
    this.setMessageDisplayed(message);
    logger.debug('-> ' + message + ' <-');
  }

  draw(context: CanvasRenderingContext2D) {
    const paddedScore = formatScore(this.score);
    context.font = '48px Slackey';
    context.fillStyle = 'orange';
    context.strokeText(paddedScore, 20, 60);
    context.fillText(paddedScore, 20, 60);
    context.strokeText('🐟 ' + this.remainingAmmunitions.toString(), 680, 60);
    context.fillText('🐟 ' + this.remainingAmmunitions.toString(), 680, 60);
    context.strokeText('❤️ ' + this.lives.toString(), 20, 110);
    context.fillText('❤️ ' + this.lives.toString(), 20, 110);
    if (this.wind !== 0) {
      const direction = this.wind < 0 ? '←' : '→';
      context.font = '24px Slackey';
      context.fillStyle = 'orange';
      context.strokeText('💨 ' + direction, 680, 110);
      context.fillText('💨 ' + direction, 680, 110);
    }
    //display levelName
    context.textAlign = 'center';
    context.font = '26px Slackey';
    context.fillStyle = 'orange';
    context.strokeText(this.levelName, GAME_WIDTH / 2, 60);
    context.fillText(this.levelName, GAME_WIDTH / 2, 60);
    context.textAlign = 'start';
    if (this.hint !== '') {
      context.save();
      context.globalAlpha = 0.72;
      context.fillStyle = '#2b1a0b';
      context.fillRect(0, GAME_HEIGHT - 42, GAME_WIDTH, 42);
      context.globalAlpha = 1;
      context.fillStyle = '#ffd166';
      context.font = '22px Slackey';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(this.hint, GAME_WIDTH / 2, GAME_HEIGHT - 21);
      context.restore();
    }
    if (this.messageDisplayed != '') {
      context.globalAlpha = 0.4;
      context.beginPath();
      context.rect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      context.fillStyle = 'black';
      context.fill();
      context.globalAlpha = 1.0;
      context.font = '36px Slackey';
      context.fillStyle = 'lightgrey';
      context.lineWidth = 3;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.strokeText(this.messageDisplayed, GAME_WIDTH / 2, GAME_HEIGHT / 2);
      context.fillText(this.messageDisplayed, GAME_WIDTH / 2, GAME_HEIGHT / 2);
      context.textAlign = 'start';
      context.textBaseline = 'alphabetic';
    }
  }
}
