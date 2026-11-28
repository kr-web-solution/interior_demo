'use client';

import React, { useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus, Copy, Trash2, FileText, Printer, Save, Sparkles, Info } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { calculateBOQItemTotal, calculateBOQTotals } from '@/lib/calculations/boq';
import { formatINR, formatINRDecimal } from '@/lib/formatters';
import { generateId } from '@/lib/utils';
import type { BOQItem, TaxConfig } from '@/types';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Select } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/common/ToastProvider';

const ROOM_OPTIONS = ['Modular Kitchen', 'Master Bedroom', 'Guest Bedroom', 'Living Room', 'Dining', 'False Ceiling', 'UPVC / Balcony'];

export function BOQBuilder() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCustomerId = searchParams.get('customerId') || '';

  const {
    activeTenant,
    tenantCustomers,
    tenantProducts,
    tenantBOQs,
    saveBOQ,
    generateQuotationFromBOQ,
  } = useAppStore();
  const { toast } = useToast();

  const defaultCustomer =
    tenantCustomers.find((c) => c.id === initialCustomerId) ??
    tenantCustomers.find((c) => c.name.toLowerCase().includes('arun')) ??
    tenantCustomers[0];

  const [editingBoqId, setEditingBoqId] = useState<string | undefined>(undefined);
  const [customerId, setCustomerId] = useState(defaultCustomer?.id ?? '');
  const [projectType, setProjectType] = useState('2BHK Full Home Interior');
  const [title, setTitle] = useState('2BHK Full Home Interior Estimate');
  const [selectedRooms, setSelectedRooms] = useState<string[]>(['Modular Kitchen', 'Master Bedroom', 'Living Room', 'False Ceiling']);
  const [items, setItems] = useState<BOQItem[]>([
    {
      id: generateId('bi'),
      room: 'Modular Kitchen',
      name: 'Modular Kitchen (BWP Marine Ply + Quartz)',
      category: 'Modular Kitchen',
      description: 'L-shape modular kitchen with soft-close hardware',
      unit: 'Set',
      quantity: 1,
      dimensions: '10ft × 8ft',
      materialRate: 125000,
      labourRate: 25000,
      lineTotal: 150000,
    },
    {
      id: generateId('bi'),
      room: 'Master Bedroom',
      name: 'Floor-to-Ceiling Wardrobe',
      category: 'Wardrobes',
      description: 'Hinged laminate wardrobe with loft storage',
      unit: 'Unit',
      quantity: 1,
      dimensions: '7ft × 9ft',
      materialRate: 75000,
      labourRate: 15000,
      lineTotal: 90000,
    },
    {
      id: generateId('bi'),
      room: 'Living Room',
      name: 'TV Media Unit',
      category: 'Furniture',
      description: 'Floating console with fluted panel backing',
      unit: 'Unit',
      quantity: 1,
      dimensions: '6ft × 5ft',
      materialRate: 28000,
      labourRate: 7000,
      lineTotal: 35000,
    },
    {
      id: generateId('bi'),
      room: 'False Ceiling',
      name: 'Gypsum Cove False Ceiling',
      category: 'Ceiling Materials',
      description: 'Living + Dining recessed cove false ceiling with LED strip',
      unit: 'Lot',
      quantity: 1,
      dimensions: '600 sq.ft',
      materialRate: 52000,
      labourRate: 23000,
      lineTotal: 75000,
    },
  ]);

  const [transportation, setTransportation] = useState(12000);
  const [miscellaneous, setMiscellaneous] = useState(8000);
  const [discountType, setDiscountType] = useState<'fixed' | 'percent'>('fixed');
  const [discountValue, setDiscountValue] = useState(15000);
  const [taxConfig, setTaxConfig] = useState<TaxConfig>({
    mode: 'cgst_sgst',
    ratePercent: 18,
    disclaimer:
      'Demo Tax Disclaimer: GST (CGST/SGST or IGST) is configurable and shown for estimation demonstration only. Verify applicable composite works or goods HSN rates with a tax advisor.',
  });

  const totals = useMemo(
    () =>
      calculateBOQTotals({
        items,
        transportation,
        miscellaneous,
        discountType,
        discountValue,
        taxConfig,
      }),
    [discountType, discountValue, items, miscellaneous, taxConfig, transportation]
  );

  const toggleRoom = (room: string) => {
    setSelectedRooms((prev) => (prev.includes(room) ? prev.filter((r) => r !== room) : [...prev, room]));
  };

  const addCatalogProduct = (productId: string) => {
    const prod = tenantProducts.find((p) => p.id === productId);
    if (!prod) return;
    const mat = Math.round(prod.sellingPrice * 0.8);
    const lab = prod.sellingPrice - mat;
    const nextItem: BOQItem = {
      id: generateId('bi'),
      room: selectedRooms[0] || 'Living Room',
      name: prod.name,
      category: prod.category,
      description: `${prod.material} · ${prod.finish}`,
      unit: prod.unit,
      quantity: 1,
      dimensions: prod.dimensions,
      materialRate: mat,
      labourRate: lab,
      lineTotal: prod.sellingPrice,
    };
    setItems((prev) => [...prev, nextItem]);
    toast({ title: `Added ${prod.name}` });
  };

  const addBlankRow = () => {
    setItems((prev) => [
      ...prev,
      {
        id: generateId('bi'),
        room: selectedRooms[0] || 'Living Room',
        name: 'Custom Interior Item',
        category: 'Custom',
        description: 'Custom joinery / site work',
        unit: 'Unit',
        quantity: 1,
        dimensions: '',
        materialRate: 20000,
        labourRate: 5000,
        lineTotal: 25000,
      },
    ]);
  };

  const updateRow = (id: string, patch: Partial<BOQItem>) => {
    setItems((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const merged = { ...row, ...patch };
        return { ...merged, lineTotal: calculateBOQItemTotal(merged) };
      })
    );
  };

  const duplicateRow = (row: BOQItem) => {
    setItems((prev) => [...prev, { ...row, id: generateId('bi'), name: `${row.name} (Copy)` }]);
  };

  const removeRow = (id: string) => {
    setItems((prev) => prev.filter((r) => r.id !== id));
  };

  const load450kPreset = () => {
    const arun = tenantCustomers.find((c) => c.name.toLowerCase().includes('arun'));
    if (arun) setCustomerId(arun.id);
    setProjectType('2BHK Full Home Interior');
    setTitle('2BHK Full Home Interior — Coimbatore');
    setItems([
      {
        id: generateId('bi'),
        room: 'Modular Kitchen',
        name: 'Modular Kitchen',
        category: 'Modular Kitchen',
        description: 'BWP Marine Ply carcass + quartz countertop + soft-close baskets',
        unit: 'Set',
        quantity: 1,
        dimensions: '10ft × 8ft',
        materialRate: 125000,
        labourRate: 25000,
        lineTotal: 150000,
      },
      {
        id: generateId('bi'),
        room: 'Master Bedroom',
        name: 'Wardrobe (Master & Bedroom 2)',
        category: 'Wardrobes',
        description: '2-unit hinged wardrobes with loft storage',
        unit: 'Set',
        quantity: 1,
        dimensions: '7ft × 9ft each',
        materialRate: 75000,
        labourRate: 15000,
        lineTotal: 90000,
      },
      {
        id: generateId('bi'),
        room: 'Living Room',
        name: 'TV Unit',
        category: 'Furniture',
        description: 'Fluted panel & floating console',
        unit: 'Unit',
        quantity: 1,
        dimensions: '6ft × 5ft',
        materialRate: 28000,
        labourRate: 7000,
        lineTotal: 35000,
      },
      {
        id: generateId('bi'),
        room: 'False Ceiling',
        name: 'False Ceiling',
        category: 'Ceiling Materials',
        description: 'Living, dining & bedrooms gypsum cove ceiling',
        unit: 'Lot',
        quantity: 1,
        dimensions: '750 sq.ft',
        materialRate: 55000,
        labourRate: 20000,
        lineTotal: 75000,
      },
      {
        id: generateId('bi'),
        room: 'Guest Bedroom',
        name: 'Guest Wardrobe & Study Desk',
        category: 'Wardrobes',
        description: 'Compact wardrobe + floating study table',
        unit: 'Set',
        quantity: 1,
        dimensions: '6ft × 8ft',
        materialRate: 26356,
        labourRate: 5000,
        lineTotal: 31356,
      },
    ]);
    setTransportation(0);
    setMiscellaneous(0);
    setDiscountType('fixed');
    setDiscountValue(0);
    setTaxConfig({ ...taxConfig, mode: 'cgst_sgst', ratePercent: 18 });
    toast({ title: 'Loaded ₹4,50,000 2BHK BOQ Preset', description: 'Ready to save or generate quotation.' });
  };

  const handleSaveBOQ = (status: 'Draft' | 'Finalized') => {
    const cust = tenantCustomers.find((c) => c.id === customerId);
    const saved = saveBOQ({
      id: editingBoqId,
      customerId,
      customerName: cust?.name || 'Customer',
      projectType,
      title,
      rooms: selectedRooms,
      items,
      transportation,
      miscellaneous,
      discountType,
      discountValue,
      taxConfig,
      status,
    });
    setEditingBoqId(saved.id);
    toast({ title: `BOQ ${saved.boqNumber} saved (${status})` });
    return saved;
  };

  const handleGenerateQuotation = () => {
    const saved = handleSaveBOQ('Finalized');
    const qt = generateQuotationFromBOQ(saved.id);
    if (qt) {
      toast({
        title: `Quotation ${qt.quotationNumber} generated`,
        description: `Grand Total: ${formatINR(qt.grandTotal)} · Visible to customer in portal.`,
      });
      router.push(`/admin/quotations/${qt.id}`);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="BOQ & Estimation Builder"
        description={`Build itemized room-by-room estimates for ${activeTenant.branding.companyName} with configurable GST & instant quotation generation.`}
        actions={
          <div className="no-print flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={load450kPreset}>
              <Sparkles className="h-3.5 w-3.5 text-[#B18C62]" aria-hidden="true" /> Load ₹4.5L 2BHK Preset
            </Button>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5" aria-hidden="true" /> Print / PDF
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleSaveBOQ('Draft')}>
              <Save className="h-3.5 w-3.5" aria-hidden="true" /> Save Draft
            </Button>
            <Button size="sm" onClick={handleGenerateQuotation}>
              <FileText className="h-3.5 w-3.5" aria-hidden="true" /> Generate Quotation
            </Button>
          </div>
        }
      />

      {/* Load Existing BOQ */}
      {tenantBOQs.length > 0 ? (
        <div className="no-print flex flex-wrap items-center gap-2 rounded-lg border border-[#E5E8E2] bg-white px-4 py-2.5 text-xs">
          <span className="font-medium text-[#777D75]">Saved BOQs:</span>
          {tenantBOQs.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                setEditingBoqId(b.id);
                setCustomerId(b.customerId);
                setProjectType(b.projectType);
                setTitle(b.title);
                setSelectedRooms(b.rooms);
                setItems(b.items);
                setTransportation(b.transportation);
                setMiscellaneous(b.miscellaneous);
                setDiscountType(b.discountType);
                setDiscountValue(b.discountValue);
                setTaxConfig(b.taxConfig);
                toast({ title: `Loaded ${b.boqNumber}` });
              }}
              className="rounded border border-[#E5E8E2] px-2.5 py-1 hover:bg-[#F5F6F3]"
            >
              {b.boqNumber} · {b.customerName}
            </button>
          ))}
        </div>
      ) : null}

      {/* Header Configuration */}
      <Card>
        <CardHeader><CardTitle>1. Project & Room Configuration</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="boq-cust">Select Customer *</Label>
              <Select id="boq-cust" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                {tenantCustomers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.city})</option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="boq-ptype">Project Type</Label>
              <Input id="boq-ptype" value={projectType} onChange={(e) => setProjectType(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="boq-title">BOQ Title</Label>
              <Input id="boq-title" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-medium text-[#252923]">Included Rooms / Scope</p>
            <div className="flex flex-wrap gap-2">
              {ROOM_OPTIONS.map((room) => {
                const active = selectedRooms.includes(room);
                return (
                  <button
                    key={room}
                    type="button"
                    onClick={() => toggleRoom(room)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${
                      active ? 'border-[#465747] bg-[#E9EEE7] text-[#303831]' : 'border-[#E5E8E2] bg-white text-[#777D75]'
                    }`}
                  >
                    {room}
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Itemized BOQ Lines */}
      <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle>2. Itemized Bill of Quantities ({items.length} items)</CardTitle>
          <div className="no-print flex flex-wrap items-center gap-2">
            <Select
              aria-label="Add product from catalogue"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  addCatalogProduct(e.target.value);
                  e.target.value = '';
                }
              }}
              className="h-8 w-56 text-xs"
            >
              <option value="">+ Add from Product Catalogue...</option>
              {tenantProducts.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({formatINR(p.sellingPrice)})</option>
              ))}
            </Select>
            <Button variant="outline" size="sm" onClick={addBlankRow}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Custom Row
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="table-wrapper">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F9F6] text-[11px] font-semibold uppercase text-[#777D75]">
                <tr>
                  <th className="border-b border-[#E5E8E2] px-3 py-2.5">Room</th>
                  <th className="border-b border-[#E5E8E2] px-3 py-2.5">Item & Dimensions</th>
                  <th className="border-b border-[#E5E8E2] px-3 py-2.5 w-20">Qty</th>
                  <th className="border-b border-[#E5E8E2] px-3 py-2.5 w-24">Unit</th>
                  <th className="border-b border-[#E5E8E2] px-3 py-2.5 w-28">Material (₹)</th>
                  <th className="border-b border-[#E5E8E2] px-3 py-2.5 w-28">Labour (₹)</th>
                  <th className="border-b border-[#E5E8E2] px-3 py-2.5 text-right">Line Total</th>
                  <th className="no-print border-b border-[#E5E8E2] px-3 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E8E2]">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-3 py-2.5 align-top">
                      <Select
                        aria-label="Room"
                        value={item.room}
                        onChange={(e) => updateRow(item.id, { room: e.target.value })}
                        className="h-8 w-36 text-xs"
                      >
                        {ROOM_OPTIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                      </Select>
                    </td>
                    <td className="px-3 py-2.5 align-top space-y-1">
                      <Input
                        aria-label="Item name"
                        value={item.name}
                        onChange={(e) => updateRow(item.id, { name: e.target.value })}
                        className="h-8 text-xs font-medium"
                      />
                      <Input
                        aria-label="Dimensions"
                        value={item.dimensions || ''}
                        onChange={(e) => updateRow(item.id, { dimensions: e.target.value })}
                        placeholder="Dimensions (e.g. 10ft x 8ft)"
                        className="h-7 text-[11px] text-[#777D75]"
                      />
                    </td>
                    <td className="px-3 py-2.5 align-top">
                      <Input
                        aria-label="Quantity"
                        type="number"
                        min={0}
                        step="0.5"
                        value={item.quantity}
                        onChange={(e) => updateRow(item.id, { quantity: Number(e.target.value) })}
                        className="h-8 w-20 text-xs"
                      />
                    </td>
                    <td className="px-3 py-2.5 align-top">
                      <Input
                        aria-label="Unit"
                        value={item.unit}
                        onChange={(e) => updateRow(item.id, { unit: e.target.value })}
                        className="h-8 w-20 text-xs"
                      />
                    </td>
                    <td className="px-3 py-2.5 align-top">
                      <Input
                        aria-label="Material rate"
                        type="number"
                        min={0}
                        value={item.materialRate}
                        onChange={(e) => updateRow(item.id, { materialRate: Number(e.target.value) })}
                        className="h-8 w-28 text-xs"
                      />
                    </td>
                    <td className="px-3 py-2.5 align-top">
                      <Input
                        aria-label="Labour rate"
                        type="number"
                        min={0}
                        value={item.labourRate}
                        onChange={(e) => updateRow(item.id, { labourRate: Number(e.target.value) })}
                        className="h-8 w-28 text-xs"
                      />
                    </td>
                    <td className="px-3 py-2.5 align-top text-right font-semibold text-[#252923] whitespace-nowrap">
                      {formatINRDecimal(item.lineTotal)}
                    </td>
                    <td className="no-print px-3 py-2.5 align-top text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => duplicateRow(item)}
                        aria-label="Duplicate row"
                        className="rounded p-1.5 text-[#777D75] hover:bg-[#F5F6F3]"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeRow(item.id)}
                        aria-label="Remove row"
                        className="rounded p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Charges, Tax Config & Summary */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader><CardTitle>3. Logistics, Discount & Tax Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="boq-trans">Transportation Charges (₹)</Label>
                <Input id="boq-trans" type="number" min={0} value={transportation} onChange={(e) => setTransportation(Number(e.target.value))} />
              </div>
              <div>
                <Label htmlFor="boq-misc">Miscellaneous Expenses (₹)</Label>
                <Input id="boq-misc" type="number" min={0} value={miscellaneous} onChange={(e) => setMiscellaneous(Number(e.target.value))} />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="boq-dtype">Discount Type</Label>
                <Select id="boq-dtype" value={discountType} onChange={(e) => setDiscountType(e.target.value as 'fixed' | 'percent')}>
                  <option value="fixed">Fixed Amount (₹)</option>
                  <option value="percent">Percentage (%)</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="boq-dval">Discount Value</Label>
                <Input id="boq-dval" type="number" min={0} value={discountValue} onChange={(e) => setDiscountValue(Number(e.target.value))} />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="boq-taxmode">GST / Tax Mode</Label>
                <Select
                  id="boq-taxmode"
                  value={taxConfig.mode}
                  onChange={(e) => setTaxConfig({ ...taxConfig, mode: e.target.value as TaxConfig['mode'] })}
                >
                  <option value="cgst_sgst">Intra-State (CGST + SGST)</option>
                  <option value="igst">Inter-State (IGST)</option>
                  <option value="exempt">Tax Exempt / Excluded</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="boq-taxrate">Tax Rate (%)</Label>
                <Input
                  id="boq-taxrate"
                  type="number"
                  min={0}
                  max={28}
                  disabled={taxConfig.mode === 'exempt'}
                  value={taxConfig.ratePercent}
                  onChange={(e) => setTaxConfig({ ...taxConfig, ratePercent: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <p>{taxConfig.disclaimer}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>4. Live Monetary Summary</CardTitle>
            <Badge tone="bronze">Decimal-Safe Calculation</Badge>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            <div className="flex justify-between"><span className="text-[#777D75]">Material Total</span><span>{formatINRDecimal(totals.materialTotal)}</span></div>
            <div className="flex justify-between"><span className="text-[#777D75]">Labour Total</span><span>{formatINRDecimal(totals.labourTotal)}</span></div>
            <div className="flex justify-between font-medium"><span>Items Subtotal</span><span>{formatINRDecimal(totals.itemsSubtotal)}</span></div>
            <div className="flex justify-between"><span className="text-[#777D75]">Transportation</span><span>{formatINRDecimal(totals.transportation)}</span></div>
            <div className="flex justify-between"><span className="text-[#777D75]">Miscellaneous</span><span>{formatINRDecimal(totals.miscellaneous)}</span></div>
            <div className="flex justify-between text-emerald-700"><span>Discount</span><span>- {formatINRDecimal(totals.discountAmount)}</span></div>
            <div className="border-t border-[#E5E8E2] pt-2 flex justify-between font-medium">
              <span>Taxable Amount</span>
              <span>{formatINRDecimal(totals.taxableAmount)}</span>
            </div>
            {taxConfig.mode === 'cgst_sgst' ? (
              <>
                <div className="flex justify-between text-xs text-[#777D75]"><span>CGST ({taxConfig.ratePercent / 2}%)</span><span>{formatINRDecimal(totals.cgstAmount)}</span></div>
                <div className="flex justify-between text-xs text-[#777D75]"><span>SGST ({taxConfig.ratePercent / 2}%)</span><span>{formatINRDecimal(totals.sgstAmount)}</span></div>
              </>
            ) : taxConfig.mode === 'igst' ? (
              <div className="flex justify-between text-xs text-[#777D75]"><span>IGST ({taxConfig.ratePercent}%)</span><span>{formatINRDecimal(totals.igstAmount)}</span></div>
            ) : null}
            <div className="border-t border-[#E5E8E2] pt-3 flex items-center justify-between text-lg font-semibold text-[#303831]">
              <span>Final Quotation Total</span>
              <span>{formatINR(totals.grandTotal)}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
