import React, { useEffect, useState } from 'react';
import { Check, ShieldCheck, Sparkles, X } from 'lucide-react';
import { ASSET_URLS } from '../data/worldData';
import { LoadedGameAssets } from '../engine/spriteLoader';
import { PinkGemIcon } from './PinkGemIcon';

export interface PurchaseConfirmRequest {
  title: string;
  categoryLabel: string;
  itemName: string;
  description: string;
  effects?: string[];
  iconUrl?: string;
  previewNode?: React.ReactNode;
  currency: 'gems' | 'gold';
  unitCost: number;
  currentBalance: number;
  ownedCount?: number;
  allowQuantity?: boolean;
  initialQty?: number;
  maxQty?: number;
  extraNote?: string;
  confirmLabel?: string;
  onConfirm: (qty: number) => void;
}

export const PurchaseConfirmModal: React.FC<{
  assets: LoadedGameAssets;
  request: PurchaseConfirmRequest | null;
  onCancel: () => void;
}> = ({ assets, request, onCancel }) => {
  const [qty, setQty] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (request) {
      setQty(Math.max(1, Math.min(request.maxQty ?? 99, request.initialQty ?? 1)));
      setSubmitting(false);
    }
  }, [request]);

  if (!request) return null;

  const isGems = request.currency === 'gems';
  const maxAllowed = request.allowQuantity ? Math.max(1, request.maxQty ?? 99) : 1;
  const safeQty = Math.max(1, Math.min(maxAllowed, qty));
  const totalCost = request.unitCost * safeQty;
  const remainingBalance = request.currentBalance - totalCost;
  const canAfford = remainingBalance >= 0;

  const handleConfirmClick = () => {
    if (!canAfford || submitting) return;
    setSubmitting(true);
    try {
      request.onConfirm(safeQty);
    } finally {
      onCancel();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div
        className={`modal-frame w-full max-w-[490px] rounded-2xl overflow-hidden flex flex-col border-2 ${
          isGems
            ? 'border-pink-400/75 shadow-[0_0_40px_rgba(236,72,153,0.28)]'
            : 'border-amber-400/75 shadow-[0_0_40px_rgba(245,158,11,0.25)]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Banner */}
        <div className="relative h-16 px-5 flex items-center justify-between border-b border-cyan-500/40 overflow-hidden shrink-0">
          <img
            src={ASSET_URLS.atlasBannerMeadow}
            alt={request.title}
            className="absolute inset-0 w-full h-full object-cover opacity-40"
          />
          <div
            className={`absolute inset-0 ${
              isGems
                ? 'bg-gradient-to-r from-[#1a0b2e] via-[#091c38]/95 to-pink-950/75'
                : 'bg-gradient-to-r from-[#061830] via-[#091e3a]/95 to-amber-950/70'
            }`}
          />
          <div className="relative z-10 flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-full border-2 flex items-center justify-center shrink-0 ${
                isGems
                  ? 'bg-pink-950/90 border-pink-400 text-pink-300'
                  : 'bg-amber-950/90 border-amber-400 text-amber-300'
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300 truncate">
                {request.categoryLabel}
              </div>
              <h3 className="font-display font-extrabold text-base text-white leading-tight truncate">
                {request.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="relative z-10 w-8 h-8 rounded-lg bg-rose-600 hover:bg-rose-500 border border-rose-300/60 flex items-center justify-center text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 bg-[#061529] space-y-4 text-xs">
          {/* Item Showcase Box */}
          <div className="p-3.5 rounded-xl bg-[#0a2140] border border-cyan-500/35 flex items-start gap-3.5">
            <div className="w-16 h-16 rounded-xl bg-slate-950/90 border border-white/15 flex items-center justify-center p-1.5 shrink-0 overflow-hidden shadow-inner">
              {request.previewNode ? (
                request.previewNode
              ) : request.iconUrl ? (
                <img
                  src={request.iconUrl}
                  alt={request.itemName}
                  className="w-full h-full object-contain drop-shadow"
                />
              ) : isGems ? (
                <PinkGemIcon className="w-9 h-9" />
              ) : (
                <img
                  src={assets.goldCoinUrl}
                  alt="Oro"
                  className="w-9 h-9 object-contain"
                />
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-display font-extrabold text-sm text-white leading-snug">
                  {request.itemName}
                </span>
                {typeof request.ownedCount === 'number' && (
                  <span className="font-mono-num text-[10.5px] font-bold text-cyan-300 bg-slate-950/75 border border-cyan-500/30 px-2 py-0.5 rounded">
                    En mochila: x{request.ownedCount}
                  </span>
                )}
              </div>
              <p className="text-[11.5px] text-slate-300 leading-relaxed">
                {request.description}
              </p>
            </div>
          </div>

          {/* Effects / Perks Details */}
          {request.effects && request.effects.length > 0 && (
            <div className="p-3 rounded-xl bg-slate-950/70 border border-cyan-500/25 space-y-1.5">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Detalles y Beneficios</span>
              </div>
              <ul className="space-y-1 text-[11px] text-slate-200">
                {request.effects.map((line) => (
                  <li key={line} className="flex items-start gap-1.5 leading-snug">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Optional Quantity Selector for Stackables */}
          {request.allowQuantity && (
            <div className="p-3 rounded-xl bg-[#0a2140] border border-cyan-500/30 flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-white">Cantidad a comprar</div>
                <div className="font-mono-num text-[10.5px] text-slate-400">
                  Precio unitario: {request.unitCost.toLocaleString('es-ES')}{' '}
                  {isGems ? 'Gemas Rosadas' : 'Oro'}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-extrabold text-white cursor-pointer"
                >
                  -
                </button>
                <input
                  type="number"
                  min={1}
                  max={maxAllowed}
                  value={safeQty}
                  onChange={(e) =>
                    setQty(
                      Math.max(
                        1,
                        Math.min(maxAllowed, Math.floor(Number(e.target.value) || 1))
                      )
                    )
                  }
                  className="w-12 h-7 text-center rounded-lg bg-slate-950 border border-cyan-500/40 text-xs font-mono-num font-bold text-white"
                />
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(maxAllowed, q + 1))}
                  className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-extrabold text-white cursor-pointer"
                >
                  +
                </button>
                {maxAllowed >= 5 && (
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(maxAllowed, q + 4))}
                    className="px-2 h-7 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-[10px] font-bold text-amber-300 cursor-pointer"
                  >
                    +5
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Economic Breakdown */}
          <div className="p-3.5 rounded-xl bg-slate-950/85 border border-white/10 space-y-2 font-mono-num">
            <div className="flex items-center justify-between text-slate-300">
              <span>Saldo actual</span>
              <span className="font-bold text-white flex items-center gap-1.5">
                {isGems ? (
                  <PinkGemIcon className="w-3.5 h-3.5" />
                ) : (
                  <img src={assets.goldCoinUrl} alt="Oro" className="w-3.5 h-3.5 object-contain" />
                )}
                <span>
                  {request.currentBalance.toLocaleString('es-ES')}{' '}
                  {isGems ? 'Gemas' : 'Oro'}
                </span>
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-300">
              <span>
                Costo de compra{safeQty > 1 ? ` (x${safeQty})` : ''}
              </span>
              <span className={`font-extrabold ${isGems ? 'text-pink-300' : 'text-amber-300'}`}>
                -{totalCost.toLocaleString('es-ES')} {isGems ? 'Gemas' : 'Oro'}
              </span>
            </div>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between">
              <span className="font-sans font-bold text-slate-200">Saldo restante</span>
              <span
                className={`font-extrabold text-sm ${
                  canAfford ? 'text-emerald-300' : 'text-rose-400'
                }`}
              >
                {canAfford
                  ? `${remainingBalance.toLocaleString('es-ES')} ${isGems ? 'Gemas' : 'Oro'}`
                  : `Faltan ${Math.abs(remainingBalance).toLocaleString('es-ES')} ${
                      isGems ? 'Gemas' : 'Oro'
                    }`}
              </span>
            </div>
          </div>

          {request.extraNote && (
            <div className="px-3 py-2 rounded-lg bg-cyan-950/45 border border-cyan-500/30 text-[11px] text-cyan-200">
              {request.extraNote}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={!canAfford || submitting}
              onClick={handleConfirmClick}
              className={`px-5 py-2.5 rounded-xl font-extrabold text-xs flex items-center gap-2 cursor-pointer disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-all ${
                isGems
                  ? 'bg-gradient-to-r from-pink-500 to-fuchsia-500 hover:brightness-110 text-white shadow-[0_0_20px_rgba(236,72,153,0.35)]'
                  : 'bg-gradient-to-r from-amber-400 to-yellow-300 hover:brightness-110 text-slate-950 shadow-[0_0_20px_rgba(245,158,11,0.3)]'
              }`}
            >
              {isGems ? (
                <PinkGemIcon className="w-4 h-4" />
              ) : (
                <img src={assets.goldCoinUrl} alt="Oro" className="w-4 h-4 object-contain" />
              )}
              <span>
                {request.confirmLabel ??
                  `Confirmar (${totalCost.toLocaleString('es-ES')} ${
                    isGems ? 'Gemas' : 'Oro'
                  })`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
