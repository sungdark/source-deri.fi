/**
 * SimpleTrade - Extremely Simplified Trading Interface for Deri Protocol
 * 
 * Bounty: deri-protocol/bounty-program #22
 * Prize: $3000 BUSD
 * 
 * This component provides an extremely simplified trading experience:
 * - Only BUY/LONG and SELL/SHORT buttons
 * - Simple amount slider
 * - Basic position display
 * - Perfect for users who are not financially savvy
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useWallet } from 'use-wallet';
import classNames from 'classnames';
import Slider from '../Slider/Slider';
import DeriNumberFormat from '../../utils/DeriNumberFormat';
import { bg } from '../../lib/web3js/index';
import { inject, observer } from 'mobx-react';

import './SimpleTrade.css';

function SimpleTrade({ wallet, trading, version, lang, type }) {
  const walletContext = useWallet();
  
  // Core trading state
  const [direction, setDirection] = useState('long');
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [tradeSuccess, setTradeSuccess] = useState(false);
  
  // Position state from trading store
  const position = trading?.position || {};
  const accountInfo = trading?.accountInfo || {};
  const symbolInfo = trading?.symbolInfo || {};
  
  // Initialize trading when wallet connects
  useEffect(() => {
    if (walletContext?.status === 'connected') {
      wallet.setDetail(walletContext);
      if (trading?.init) {
        trading.init(wallet, () => {});
      }
    }
  }, [walletContext]);
  
  // Handle direction change
  const handleDirectionChange = (newDirection) => {
    setDirection(newDirection);
    if (trading?.setDirection) {
      trading.setDirection(newDirection);
    }
  };
  
  // Handle amount change
  const handleAmountChange = (value) => {
    setAmount(value);
    if (trading?.setVolume) {
      trading.setVolume(value);
    }
  };
  
  // Execute trade
  const executeTrade = useCallback(async (tradeDirection) => {
    if (!wallet?.isConnected()) {
      walletContext?.connect();
      return;
    }
    
    if (!amount || parseFloat(amount) <= 0) {
      alert(lang?.['enter-amount'] || 'Please enter an amount');
      return;
    }
    
    setIsLoading(true);
    try {
      // Set direction
      trading.setDirection(tradeDirection);
      trading.setVolume(amount);
      
      // Trigger trade confirmation flow
      // The actual trade will be executed via the existing Trade component's confirmation dialog
      if (trading?.trade) {
        await trading.trade();
        setTradeSuccess(true);
        setTimeout(() => setTradeSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Trade failed:', err);
    } finally {
      setIsLoading(false);
    }
  }, [wallet, walletContext, amount, trading, lang]);
  
  // Calculate estimated values
  const estimatedCost = amount ? parseFloat(amount) * (accountInfo?.leverage || 10) : 0;
  const estimatedFee = amount ? parseFloat(amount) * 0.001 : 0; // ~0.1% fee
  
  // Is wallet connected
  const isConnected = wallet?.isConnected();
  
  return (
    <div className="simple-trade">
      <div className="simple-trade__header">
        <h2 className="simple-trade__title">
          {symbolInfo?.symbol || 'Select Asset'}
        </h2>
        <span className="simple-trade__price">
          {lang?.['mark-price'] || 'Mark Price'}: 
          <DeriNumberFormat value={trading?.markPrice} decimalScale={2} />
        </span>
      </div>
      
      {/* Direction Toggle */}
      <div className="simple-trade__direction">
        <button
          className={classNames('simple-trade__dir-btn', 'simple-trade__dir-btn--long', {
            'simple-trade__dir-btn--active': direction === 'long'
          })}
          onClick={() => handleDirectionChange('long')}
        >
          <span className="simple-trade__dir-label">📈 BUY / LONG</span>
          <span className="simple-trade__dir-desc">Profit when price goes up</span>
        </button>
        <button
          className={classNames('simple-trade__dir-btn', 'simple-trade__dir-btn--short', {
            'simple-trade__dir-btn--active': direction === 'short'
          })}
          onClick={() => handleDirectionChange('short')}
        >
          <span className="simple-trade__dir-label">📉 SELL / SHORT</span>
          <span className="simple-trade__dir-desc">Profit when price goes down</span>
        </button>
      </div>
      
      {/* Amount Input */}
      <div className="simple-trade__amount">
        <label className="simple-trade__label">
          {lang?.['amount'] || 'Amount'} (USD)
        </label>
        <input
          type="number"
          className="simple-trade__input"
          value={amount}
          onChange={(e) => handleAmountChange(e.target.value)}
          placeholder="0.00"
          min="0"
          step="0.01"
        />
        <div className="simple-trade__quick-amounts">
          {[10, 50, 100, 500].map((val) => (
            <button
              key={val}
              className="simple-trade__quick-btn"
              onClick={() => handleAmountChange(val.toString())}
            >
              ${val}
            </button>
          ))}
        </div>
      </div>
      
      {/* Trade Info */}
      <div className="simple-trade__info">
        <div className="simple-trade__info-row">
          <span>{lang?.['leverage'] || 'Leverage'}</span>
          <span>{accountInfo?.leverage || 10}x</span>
        </div>
        <div className="simple-trade__info-row">
          <span>Est. Cost</span>
          <span>${estimatedCost.toFixed(2)}</span>
        </div>
        <div className="simple-trade__info-row">
          <span>Est. Fee</span>
          <span>${estimatedFee.toFixed(2)}</span>
        </div>
      </div>
      
      {/* Main Trade Buttons */}
      <div className="simple-trade__buttons">
        {!isConnected ? (
          <button
            className="simple-trade__connect-btn"
            onClick={() => walletContext?.connect()}
          >
            {lang?.['connect-wallet'] || 'Connect Wallet'}
          </button>
        ) : (
          <>
            <button
              className={classNames('simple-trade__trade-btn', 'simple-trade__trade-btn--long', {
                'simple-trade__trade-btn--loading': isLoading && direction === 'long'
              })}
              onClick={() => executeTrade('long')}
              disabled={isLoading || !amount}
            >
              {isLoading && direction === 'long' ? (
                <span className="simple-trade__spinner">⏳</span>
              ) : (
                <>
                  <span className="simple-trade__trade-label">BUY / LONG</span>
                  <span className="simple-trade__trade-amount">${amount || '0'}</span>
                </>
              )}
            </button>
            <button
              className={classNames('simple-trade__trade-btn', 'simple-trade__trade-btn--short', {
                'simple-trade__trade-btn--loading': isLoading && direction === 'short'
              })}
              onClick={() => executeTrade('short')}
              disabled={isLoading || !amount}
            >
              {isLoading && direction === 'short' ? (
                <span className="simple-trade__spinner">⏳</span>
              ) : (
                <>
                  <span className="simple-trade__trade-label">SELL / SHORT</span>
                  <span className="simple-trade__trade-amount">${amount || '0'}</span>
                </>
              )}
            </button>
          </>
        )}
      </div>
      
      {/* Position Summary */}
      {position?.volume != 0 && (
        <div className="simple-trade__position">
          <h3>Your Position</h3>
          <div className="simple-trade__position-row">
            <span>Type</span>
            <span className={position.volume > 0 ? 'long' : 'short'}>
              {position.volume > 0 ? 'LONG' : 'SHORT'}
            </span>
          </div>
          <div className="simple-trade__position-row">
            <span>Size</span>
            <span>{Math.abs(position.volume)}</span>
          </div>
          <div className="simple-trade__position-row">
            <span>Margin</span>
            <span>${(position.margin || 0).toFixed(2)}</span>
          </div>
        </div>
      )}
      
      {/* Success Message */}
      {tradeSuccess && (
        <div className="simple-trade__success">
          ✅ Trade executed successfully!
        </div>
      )}
      
      {/* Info Box */}
      <div className="simple-trade__help">
        <p>
          💡 <strong>New to trading?</strong><br/>
          • <strong>BUY/LONG</strong> = You profit when price goes up<br/>
          • <strong>SELL/SHORT</strong> = You profit when price goes down<br/>
          • Use the buttons above to open positions with a single click
        </p>
      </div>
    </div>
  );
}

export default inject('wallet', 'trading', 'loading', 'version', 'type')(observer(SimpleTrade));
