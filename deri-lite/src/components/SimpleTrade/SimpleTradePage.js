/**
 * SimpleTradePage - Wrapper for SimpleTrade component
 * 
 * Provides the MobX store context for the simplified trading interface.
 */

import React, { useEffect } from 'react';
import SimpleTrade from './SimpleTrade';
import AreaPicker from '../AreaPicker/AreaPicker';
import './SimpleTrade.css';

function SimpleTradePage({ lang }) {
  useEffect(() => {
    // Set document title
    document.title = 'Simple Trade - Deri Protocol';
  }, []);

  return (
    <div className="trade-container simple-trade-page">
      <AreaPicker lang={lang} />
      <div className="trade-body lite">
        <div className="simple-trade-header">
          <a href="#/pro/trade/futures" className="simple-trade-back">
            ← Back to Pro Trading
          </a>
          <h1 className="simple-trade-heading">Simple Trade</h1>
          <p className="simple-trade-subheading">
            Trading made easy - just pick BUY or SELL
          </p>
        </div>
        <SimpleTrade lang={lang} />
      </div>
    </div>
  );
}

export default SimpleTradePage;
