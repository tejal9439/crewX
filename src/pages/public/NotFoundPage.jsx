import React from 'react';
import { Link } from 'react-router-dom';
import { RetroWindow, Sticker, Badge } from '../../components/retro';
import { Button } from '../../components/common';
import { AlertTriangle, Home, Terminal } from 'lucide-react';

/**
 * NotFoundPage (404)
 * Styled like a retro OS fatal error dialog / CRT crash screen.
 */
export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-surface-dark flex items-center justify-center p-4 selection:bg-rose-500 selection:text-white">
      <div className="max-w-xl w-full">
        <RetroWindow
          title="FATAL SYSTEM EXCEPTION: 0x00000404"
          tabLabel="SYS_ERROR"
          address="crewx.app/system/crash"
          accent="#ef4444"
          status="Process Aborted • Corrupt Pointer"
          className="shadow-retro-xl"
        >
          <div className="space-y-4">
            {/* Header banner */}
            <div className="flex items-center justify-between pb-3 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-red-500/20 border-2 border-red-500 flex items-center justify-center text-red-500 shadow-retro-sm">
                  <AlertTriangle className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h1 className="font-pixel text-lg text-red-400 leading-snug">
                    404: ROUTE_NOT_FOUND
                  </h1>
                  <span className="text-xs font-mono text-slate-300">
                    KERNEL_DRIVER_UNRESOLVED at address 0x00000404
                  </span>
                </div>
              </div>

              <Sticker color="#ef4444" textColor="#ffffff" tilt={2}>
                HALTED
              </Sticker>
            </div>

            {/* Diagnostic readout in retro CRT style */}
            <div className="p-4 bg-surface-sunken border-2 border-black font-sans text-base text-slate-200 space-y-2.5 select-text shadow-inner">
              <p className="text-red-400 font-pixel text-sm">
                *** STOP: 0x00000404 (PAGE_NOT_FOUND_EXCEPTION)
              </p>
              <p className="text-slate-300 text-base leading-relaxed prose-measure">
                The requested URL path was not located in the CrewX active registry. If this is the first time you have seen this Stop error screen, restart your navigation or check the system sector.
              </p>
              <div className="pt-2 text-xs text-slate-300 font-mono space-y-0.5 border-t border-neutral-800">
                <div>CALL_STACK: /router/v6/dispatch.js:L18</div>
                <div>ACTIVE_CLUSTER: SIH-2026-GRID</div>
                <div>MEMORY_DUMP: Complete (0x404FF bytes written)</div>
              </div>
            </div>

            {/* Recovery actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t-2 border-black">
              <div className="flex items-center gap-2 text-sm font-sans text-slate-300">
                <Terminal className="w-4 h-4 text-accent" />
                <span>Press any action to recover:</span>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Link to="/home" className="flex-1 sm:flex-none">
                  <Button variant="primary" size="sm" icon={<Home className="w-3.5 h-3.5" />}>
                    Return Home
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </RetroWindow>
      </div>
    </div>
  );
}
