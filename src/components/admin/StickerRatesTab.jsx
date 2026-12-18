import React, { useState, useEffect, useMemo } from "react";
import {
  FiEdit,
  FiTrash2,
  FiPlus,
  FiCheck,
  FiX,
  FiRefreshCw,
  FiTag,
  FiLayers,
  FiCreditCard,
} from "react-icons/fi";
import {
  fetchStickerRatesApi,
  createStickerRateApi,
  updateStickerRateApi,
  deleteStickerRateApi,
} from "@/services/api";

const CATEGORIES = [
  { id: "sticker", label: "Sticker", icon: FiTag },
  { id: "label", label: "Label", icon: FiLayers },
  { id: "card", label: "Card Sheet", icon: FiCreditCard },
];

const SHEET_SIZES = ["13x19", "12x18"];

export default function StickerRatesTab({ token, onNotify }) {
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("sticker");
  const [sizeFilter, setSizeFilter] = useState("13x19");

  // Edit modal state
  const [editingRow, setEditingRow] = useState(null);
  const [editForm, setEditForm] = useState({ sheetType: "", slabs: [] });
  const [savingEdit, setSavingEdit] = useState(false);

  // Add modal state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    category: "sticker",
    sheetSize: "13x19",
    sheetType: "",
    slabs: [
      { label: "1-10", minQty: 1, maxQty: 10, a2vRate: "", clientRate: "" },
      { label: "10-90", minQty: 11, maxQty: 90, a2vRate: "", clientRate: "" },
      { label: "90+", minQty: 91, maxQty: "", a2vRate: "", clientRate: "" },
    ],
  });
  const [savingAdd, setSavingAdd] = useState(false);

  const loadRates = async () => {
    setLoading(true);
    try {
      const data = await fetchStickerRatesApi();
      setRates(Array.isArray(data) ? data : []);
    } catch (err) {
      onNotify?.("error", err.message || "Failed to load sticker rates");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRates();
  }, []);

  const filteredRates = useMemo(
    () => rates.filter((r) => r.category === categoryFilter && r.sheetSize === sizeFilter),
    [rates, categoryFilter, sizeFilter]
  );

  const openEditModal = (row) => {
    setEditingRow(row);
    setEditForm({
      sheetType: row.sheetType,
      slabs: (row.slabs || []).map((s) => ({
        label: s.label,
        minQty: s.minQty,
        maxQty: s.maxQty ?? "",
        a2vRate: s.a2vRate ?? "",
        clientRate: s.clientRate === null || s.clientRate === undefined ? "" : s.clientRate,
      })),
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingRow) return;
    setSavingEdit(true);
    try {
      const payload = {
        sheetType: editForm.sheetType.trim(),
        slabs: editForm.slabs.map((s) => ({
          label: s.label.trim(),
          minQty: Number(s.minQty) || 1,
          maxQty: s.maxQty === "" || s.maxQty === null ? null : Number(s.maxQty),
          a2vRate: Number(s.a2vRate) || 0,
          clientRate: s.clientRate === "" || s.clientRate === null ? null : Number(s.clientRate),
        })),
      };
      const updated = await updateStickerRateApi(editingRow._id, payload, token);
      setRates((prev) => prev.map((r) => (r._id === updated._id ? updated : r)));
      setEditingRow(null);
      onNotify?.("success", `Updated '${updated.sheetType}' successfully.`);
    } catch (err) {
      onNotify?.("error", err.message || "Failed to update sheet rate");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!addForm.sheetType.trim()) return;
    setSavingAdd(true);
    try {
      const payload = {
        category: addForm.category,
        sheetSize: addForm.sheetSize,
        sheetType: addForm.sheetType.trim(),
        slabs: addForm.slabs
          .filter((s) => s.label.trim() && s.a2vRate !== "")
          .map((s) => ({
            label: s.label.trim(),
            minQty: Number(s.minQty) || 1,
            maxQty: s.maxQty === "" || s.maxQty === null ? null : Number(s.maxQty),
            a2vRate: Number(s.a2vRate) || 0,
            clientRate: s.clientRate === "" || s.clientRate === null ? null : Number(s.clientRate),
          })),
      };
      const created = await createStickerRateApi(payload, token);
      setRates((prev) => [...prev, created]);
      setIsAddOpen(false);
      setAddForm((prev) => ({ ...prev, sheetType: "" }));
      onNotify?.("success", `Added '${created.sheetType}' successfully.`);
    } catch (err) {
      onNotify?.("error", err.message || "Failed to create sheet rate");
    } finally {
      setSavingAdd(false);
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Delete '${row.sheetType}' (${row.category.toUpperCase()} ${row.sheetSize})?`)) {
      return;
    }
    try {
      await deleteStickerRateApi(row._id, token);
      setRates((prev) => prev.filter((r) => r._id !== row._id));
      onNotify?.("success", `Deleted '${row.sheetType}'.`);
    } catch (err) {
      onNotify?.("error", err.message || "Failed to delete sheet rate");
    }
  };

  const updateSlabField = (setter, index, field, value) => {
    setter((prev) => ({
      ...prev,
      slabs: prev.slabs.map((s, i) => (i === index ? { ...s, [field]: value } : s)),
    }));
  };

  return (
    <div className="space-y-4">
      {/* Top Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Category Filter */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const active = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    active ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 text-orange-600" />
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Sheet Size Filter */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {SHEET_SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setSizeFilter(sz)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  sizeFilter === sz ? "bg-slate-900 text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {sz === "13x19" ? '13" × 19" (Default)' : '12" × 18"'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadRates}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl cursor-pointer"
          >
            <FiRefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              setAddForm((prev) => ({
                ...prev,
                category: categoryFilter,
                sheetSize: sizeFilter,
              }));
              setIsAddOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-xs cursor-pointer"
          >
            <FiPlus className="w-4 h-4" />
            Add Sheet Type
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading sheet rates...</div>
        ) : filteredRates.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No sheet types found for {categoryFilter.toUpperCase()} ({sizeFilter}).
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-4 font-bold">#</th>
                  <th className="py-3 px-4 font-bold">Sheet Type</th>
                  <th className="py-3 px-4 font-bold">Quantity Slabs (A2V Vendor Rate vs Client Rate)</th>
                  <th className="py-3 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRates.map((row, idx) => (
                  <tr key={row._id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-400 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{row.sheetType}</td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-2">
                        {(row.slabs || []).map((slab) => (
                          <div
                            key={slab.label}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5"
                          >
                            <div className="text-[10px] font-bold text-slate-500 uppercase">
                              Qty {slab.label}
                            </div>
                            <div className="mt-0.5 flex items-center gap-2">
                              <span className="text-slate-700">
                                A2V: <strong>₹{slab.a2vRate}</strong>
                              </span>
                              <span className="text-slate-300">|</span>
                              {slab.clientRate !== null && slab.clientRate !== undefined ? (
                                <span className="text-emerald-700 font-bold">
                                  Client: ₹{slab.clientRate}
                                </span>
                              ) : (
                                <span className="text-amber-600 font-semibold">Client: Blank</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(row)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold mr-1.5 cursor-pointer"
                      >
                        <FiEdit className="w-3.5 h-3.5" />
                        Edit Rates
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(row)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold cursor-pointer"
                      >
                        <FiTrash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editingRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Edit Sheet Rates</h3>
                <p className="text-xs text-slate-500">
                  {editingRow.category.toUpperCase()} · {editingRow.sheetSize}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingRow(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Sheet Type Name</label>
                <input
                  type="text"
                  required
                  value={editForm.sheetType}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, sheetType: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="space-y-2.5">
                <label className="block text-xs font-bold text-slate-700">Quantity Slabs</label>
                {editForm.slabs.map((slab, idx) => (
                  <div key={idx} className="grid grid-cols-3 gap-2 items-center bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <div>
                      <span className="block text-[10px] font-bold text-slate-500 uppercase">Slab</span>
                      <input
                        type="text"
                        required
                        value={slab.label}
                        onChange={(e) => updateSlabField(setEditForm, idx, "label", e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-500 uppercase">A2V Rate (₹)</span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        required
                        value={slab.a2vRate}
                        onChange={(e) => updateSlabField(setEditForm, idx, "a2vRate", e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-emerald-700 uppercase">Client Rate (₹)</span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        placeholder="Blank"
                        value={slab.clientRate}
                        onChange={(e) => updateSlabField(setEditForm, idx, "clientRate", e.target.value)}
                        className="w-full rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingRow(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  <FiCheck className="w-4 h-4" />
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Add New Sheet Type</h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={addForm.category}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, category: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="sticker">Sticker</option>
                    <option value="label">Label</option>
                    <option value="card">Card Sheet</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Sheet Size</label>
                  <select
                    value={addForm.sheetSize}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, sheetSize: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="13x19">13" × 19"</option>
                    <option value="12x18">12" × 18"</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Sheet Type Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. (D) VENYL SHEET"
                  value={addForm.sheetType}
                  onChange={(e) => setAddForm((prev) => ({ ...prev, sheetType: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">Quantity Slabs</label>
                {addForm.slabs.map((slab, idx) => (
                  <div key={idx} className="grid grid-cols-5 gap-2 items-center bg-slate-50 p-2 rounded-xl border border-slate-200 text-xs">
                    <input
                      type="text"
                      placeholder="Label"
                      value={slab.label}
                      onChange={(e) => updateSlabField(setAddForm, idx, "label", e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1.5"
                    />
                    <input
                      type="number"
                      placeholder="Min"
                      value={slab.minQty}
                      onChange={(e) => updateSlabField(setAddForm, idx, "minQty", e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1.5"
                    />
                    <input
                      type="number"
                      placeholder="Max (empty=+)"
                      value={slab.maxQty}
                      onChange={(e) => updateSlabField(setAddForm, idx, "maxQty", e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1.5"
                    />
                    <input
                      type="number"
                      placeholder="A2V ₹"
                      value={slab.a2vRate}
                      onChange={(e) => updateSlabField(setAddForm, idx, "a2vRate", e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1.5"
                    />
                    <input
                      type="number"
                      placeholder="Client ₹"
                      value={slab.clientRate}
                      onChange={(e) => updateSlabField(setAddForm, idx, "clientRate", e.target.value)}
                      className="rounded-lg border border-emerald-300 bg-white px-2 py-1.5"
                    />
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingAdd}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  <FiPlus className="w-4 h-4" />
                  {savingAdd ? "Adding..." : "Add Sheet Type"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
