import React from 'react';
import { Sidebar } from './Sidebar';
import { BottomTabBar } from './BottomTabBar';
import { size } from '../../theme/tokens';

export interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        width: '100vw',
        overflow: 'hidden',
        backgroundColor: 'var(--background)',
      }}
    >
      <Sidebar />
      <main
        style={{
          flex: 1,
          minWidth: 0,
          height: '100%',
          overflowY: 'auto',
          padding: '28px 32px 84px',
        }}
      >
        <div
          style={{
            maxWidth: size.maxContentWidth,
            margin: '0 auto',
            width: '100%',
          }}
        >
          {children}
        </div>
      </main>
      <BottomTabBar />
    </div>
  );
};
