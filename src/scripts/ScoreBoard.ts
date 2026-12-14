import { GAME_HEIGHT, GAME_WIDTH } from './config';
import { logger } from './logger';

export class ScoreBoard {
  private score: number;
  private remainingAmmunitions: number;
  private levelName: string;
  private messageDisplayed: string;

  constructor(score: number) {
    this.score = score;
    this.remainingAmmunitions = 99;
    this.levelName = 'Ready?';
    this.messageDisplayed = '';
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

  draw(context: CanvasRenderingContext2D) {
    const currentScore = this.score.toString();
    const paddedScore = currentScore.padStart(5, '0');
    context.font = '48px Slackey';
    context.fillStyle = 'orange';
    context.strokeText(paddedScore, 20, 60);
    context.fillText(paddedScore, 20, 60);
    context.strokeText('🐟 ' + this.remainingAmmunitions.toString(), 680, 60);
    context.fillText('🐟 ' + this.remainingAmmunitions.toString(), 680, 60);
    //display levelName
    context.font = '30px Slackey';
    context.fillStyle = 'orange';
    context.strokeText(this.levelName, 350, 60);
    context.fillText(this.levelName, 350, 60);
    if (this.messageDisplayed != '') {
      context.globalAlpha = 0.4;
      context.rect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      context.fillStyle = 'black';
      context.fill();
      context.globalAlpha = 1.0;
      context.font = '36px Slackey';
      context.fillStyle = 'lightgrey';
      context.lineWidth = 3;
      context.strokeText(this.messageDisplayed, 271, 301);
      context.fillText(this.messageDisplayed, 270, 300);
    }
  }
}
