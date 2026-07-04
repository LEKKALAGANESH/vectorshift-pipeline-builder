import { Component } from 'react';

import { Button } from './ui/Button';
import { Icon } from './ui/Icon';
import styles from './ErrorBoundary.module.css';

/**
 * App-level error boundary. A render error in any node or panel is contained here
 * with a recoverable fallback instead of a blank screen. `resetKey` lets the user
 * retry by remounting the subtree.
 */
export class ErrorBoundary extends Component {
  state = { error: null, resetKey: 0 };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // In a real deployment this is where we'd forward to an error tracker.
    console.error('Unhandled UI error:', error, info);
  }

  handleReset = () => {
    this.setState((state) => ({ error: null, resetKey: state.resetKey + 1 }));
  };

  render() {
    const { error, resetKey } = this.state;

    if (error) {
      return (
        <div className={styles.wrapper} role="alert">
          <span className={styles.iconBadge}>
            <Icon name="alert" size={22} />
          </span>
          <h1 className={styles.title}>Something went wrong</h1>
          <p className={styles.message}>
            The canvas hit an unexpected error. Your browser tab is still fine —
            reset to keep working.
          </p>
          <Button onClick={this.handleReset}>Reset canvas</Button>
        </div>
      );
    }

    // Remounting on resetKey clears any bad state in the subtree.
    return <div key={resetKey} className={styles.host}>{this.props.children}</div>;
  }
}
