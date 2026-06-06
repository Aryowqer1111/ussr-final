import React, { useState } from 'react';
import { GameState, ActiveBarterDeal } from '../types';
import { Settings, Info, Briefcase, TrendingUp, TrendingDown, Repeat, AlertTriangle, Truck } from 'lucide-react';

export function BarterTab({ state, initiateBarterDeal }: { state: GameState, initiateBarterDeal: (deal: Omit<ActiveBarterDeal, "id" | "status" | "failureReason">) => void }) {
    
    // We determine the active regional jurisdiction
    let myRegion: any = null;
    let myType: 'republic' | 'oblast' | 'raion' | null = null;

    if (state.regionAssignment) {
        // Quick find
        for (const repId in state.regionalEconomies) {
            const rep = state.regionalEconomies[repId];
            if (rep.republicId === state.regionAssignment) { myRegion = rep; myType = 'republic'; break; }
            for (const obl of rep.oblasts) {
                if (obl.oblastId === state.regionAssignment) { myRegion = obl; myType = 'oblast'; break; }
                for (const rai of obl.raions) {
                    if (rai.raionId === state.regionAssignment) { myRegion = rai; myType = 'raion'; break; }
                }
            }
        }
    }

    const [selectedOfferRes, setSelectedOfferRes] = useState<string>("energy");
    const [offerAmount, setOfferAmount] = useState<number>(100);
    const [selectedReqRes, setSelectedReqRes] = useState<string>("minerals");
    const [reqAmount, setReqAmount] = useState<number>(100);
    const [useTolkach, setUseTolkach] = useState<boolean>(false);
    const [targetRegionId, setTargetRegionId] = useState<string>("");

    if (!myRegion) {
        return (
            <div className="p-8 text-center bg-white shadow-sm border border-gray-200">
                <AlertTriangle className="w-12 h-12 mx-auto text-yellow-500 mb-4" />
                <h2 className="text-xl font-bold mb-2">Отдел неформального снабжения недоступен</h2>
                <p className="text-gray-600">Вы сейчас находитесь на должности в Центральном Аппарате. Бартерный обмен возможен только при управлении конкретным регионом.</p>
            </div>
        );
    }

    // Collect partners
    const partners = [];
    for (const repId in state.regionalEconomies) {
        const rep = state.regionalEconomies[repId];
        if (rep.republicId !== myRegion.id && rep.republicId !== myRegion.republicId && rep.republicId !== myRegion.oblastId && rep.republicId !== myRegion.raionId) partners.push({ id: rep.republicId, name: rep.name, type: 'republic' });
        for (const obl of rep.oblasts) {
            if (obl.oblastId !== myRegion.id && obl.oblastId !== myRegion.republicId && obl.oblastId !== myRegion.oblastId && obl.oblastId !== myRegion.raionId) partners.push({ id: obl.oblastId, name: obl.name, type: 'oblast' });
            for (const rai of obl.raions) {
                if (rai.raionId !== myRegion.id && rai.raionId !== myRegion.republicId && rai.raionId !== myRegion.oblastId && rai.raionId !== myRegion.raionId) partners.push({ id: rai.raionId, name: rai.name, type: 'raion' });
            }
        }
    }

    const handleInitiate = () => {
        if (!targetRegionId) return;
        const tgt = partners.find(p => p.id === targetRegionId);
        if (!tgt) return;
        
        let turnsLeft = 2; // base
        if (myType === 'raion' && tgt.type === 'raion') turnsLeft = 1;
        if (myType === 'republic' || tgt.type === 'republic') turnsLeft = 3;
        
        initiateBarterDeal({
            sourceType: myType,
            sourceId: myRegion.id || myRegion.republicId || myRegion.oblastId || myRegion.raionId,
            targetType: tgt.type as any,
            targetId: tgt.id,
            targetName: tgt.name,
            offeredResource: selectedOfferRes,
            offeredAmount: offerAmount,
            requestedResource: selectedReqRes,
            requestedAmount: reqAmount,
            turnsLeft: useTolkach ? Math.max(1, turnsLeft - 1) : turnsLeft,
            useTolkach
        });
    };

    return (
        <div className="max-w-4xl space-y-6">
            <h2 className="text-2xl font-serif font-bold border-b-2 border-gray-400 pb-2 flex items-center gap-2">
                <Repeat className="text-red-700 w-6 h-6" /> Управление Снабжением (Бартер)
            </h2>
            <div className="text-sm bg-gray-100 p-4 border border-gray-300 shadow-sm leading-relaxed text-gray-800">
                Из-за хронических сбоев в централизованных поставках, мы вынуждены искать возможности прямого обмена с другими административными единицами. Здесь мы можем согласовать неформальную передачу излишков в обмен на дефицитные ресурсы. Использование опытных снабженцев-"толкачей" ускоряет сделки и снижает риски срыва, но стоит политического капитала.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-4 shadow-sm border border-gray-200">
                    <h3 className="font-bold text-sm uppercase mb-4 border-b pb-2 flex items-center gap-2">
                        <TrendingUp className="text-green-600 w-4 h-4" /> Наши ресурсы
                    </h3>
                    <div className="grid grid-cols-2 gap-2 text-sm font-mono">
                        <div>Энергия: {Math.floor(myRegion.resources?.energy || 0)}</div>
                        <div>Материалы: {Math.floor(myRegion.resources?.minerals || 0)}</div>
                        <div>Пища: {Math.floor(myRegion.resources?.food || 0)}</div>
                        <div>ТНП: {Math.floor(myRegion.resources?.consumer || 0)}</div>
                        <div>Воен.пром: {Math.floor(myRegion.resources?.military || 0)}</div>
                    </div>
                </div>

                <div className="bg-white p-4 shadow-sm border border-gray-200">
                    <h3 className="font-bold text-sm uppercase mb-4 border-b pb-2 flex items-center gap-2">
                        <Truck className="text-blue-600 w-4 h-4" /> Активные поставки
                    </h3>
                    {state.barterDeals.filter(d => d.status === 'in_transit').length === 0 ? (
                        <div className="text-gray-500 text-sm italic">Нет активных сделок.</div>
                    ) : (
                         <div className="space-y-2">
                            {state.barterDeals.filter(d => d.status === 'in_transit').map(d => (
                                <div key={d.id} className="text-xs border p-2 bg-blue-50">
                                    <div className="font-bold">{d.targetName}</div>
                                    <div className="flex justify-between mt-1 opacity-80">
                                        <span>Отдаем: {d.offeredAmount} {d.offeredResource}</span>
                                        <span>Ждем: {d.requestedAmount} {d.requestedResource}</span>
                                    </div>
                                    <div className="mt-1 font-bold text-blue-800">
                                        Осталось: {d.turnsLeft} нед. {d.useTolkach && "(толкач)"}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white p-6 shadow-sm border border-gray-300 mt-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-red-700"></div>
                <h3 className="font-bold text-lg mb-6 flex items-center gap-2 relative z-10">
                    <Settings className="text-red-700 w-5 h-5" /> Организация сделки
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Предлагаем ресурс</label>
                            <select className="w-full p-2 border border-gray-300 text-sm bg-gray-50" value={selectedOfferRes} onChange={e => setSelectedOfferRes(e.target.value)}>
                                <option value="energy">Энергия</option>
                                <option value="minerals">Сырье / Материалы</option>
                                <option value="food">Продовольствие</option>
                                <option value="consumer">ТНП</option>
                                <option value="military">Оборонная продукция</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Количество</label>
                            <input type="number" min="1" step="10" value={offerAmount} onChange={e => setOfferAmount(Number(e.target.value))} className="w-full p-2 border border-gray-300 text-sm bg-gray-50 font-mono" />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Ожидаем ресурс</label>
                            <select className="w-full p-2 border border-gray-300 text-sm bg-gray-50" value={selectedReqRes} onChange={e => setSelectedReqRes(e.target.value)}>
                                <option value="minerals">Сырье / Материалы</option>
                                <option value="energy">Энергия</option>
                                <option value="food">Продовольствие</option>
                                <option value="consumer">ТНП</option>
                                <option value="military">Оборонная продукция</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Количество</label>
                            <input type="number" min="1" step="10" value={reqAmount} onChange={e => setReqAmount(Number(e.target.value))} className="w-full p-2 border border-gray-300 text-sm bg-gray-50 font-mono" />
                        </div>
                    </div>
                </div>

                <div className="mt-6 space-y-4 relative z-10">
                    <div>
                        <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Контрагент</label>
                        <select className="w-full p-2 border border-gray-300 text-sm bg-gray-50" value={targetRegionId} onChange={e => setTargetRegionId(e.target.value)}>
                            <option value="">-- Выберите контрагента --</option>
                            {partners.slice(0, 100).map(p => (
                                <option key={p.id} value={p.id}>{p.name} ({p.type})</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex items-center gap-2 bg-gray-50 p-3 border border-gray-200">
                        <input type="checkbox" id="tolkach" checked={useTolkach} onChange={e => setUseTolkach(e.target.checked)} className="w-4 h-4" />
                        <label htmlFor="tolkach" className="text-sm font-bold opacity-80 cursor-pointer">
                            Задействовать 'Толкача' (-15 Политического Капитала вместо -5)
                        </label>
                        <Info className="w-4 h-4 ml-auto text-gray-400" />
                    </div>

                    <button 
                        onClick={handleInitiate}
                        disabled={!targetRegionId || offerAmount <= 0 || reqAmount <= 0}
                        className="w-full p-3 font-bold uppercase text-sm tracking-wide transition-colors bg-red-700 text-white hover:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Ударить по рукам (Начать поставку)
                    </button>
                    
                    {useTolkach && <p className="text-[10px] text-gray-500 text-center uppercase tracking-wider">Шанс срыва сделки снижен, сроки сокращены на 1 неделю.</p>}
                </div>
            </div>
            
            <div className="bg-white p-4 shadow-sm border border-gray-200 mt-6 opacity-70">
                <h3 className="font-bold text-sm uppercase mb-2">История сделок</h3>
                <div className="h-32 overflow-y-auto space-y-1">
                    {state.barterDeals.filter(d => d.status !== 'in_transit').slice(-10).reverse().map(d => (
                        <div key={d.id} className={`text-xs border px-2 py-1 flex justify-between ${d.status === 'completed' ? 'bg-green-50 border-green-200 text-green-900' : 'bg-red-50 border-red-200 text-red-900'}`}>
                            <span>{d.targetName}</span>
                            <span>{d.status === 'completed' ? '✅ Успех' : '❌ Срыв'}</span>
                        </div>
                    ))}
                    {state.barterDeals.filter(d => d.status !== 'in_transit').length === 0 && <div className="text-xs text-center p-4">История пуста</div>}
                </div>
            </div>
        </div>
    );
}
