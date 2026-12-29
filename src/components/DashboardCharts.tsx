"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface KasMonthlyPoint {
  bulan: string;
  masuk: number;
  keluar: number;
}

export interface AspirasiPiePoint {
  name: string;
  value: number;
  color: string;
}

function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatCompactRupiah(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}jt`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}rb`;
  return String(value);
}

export function DashboardCharts({
  kasMonthly,
  aspirasiPie,
}: {
  kasMonthly: KasMonthlyPoint[];
  aspirasiPie: AspirasiPiePoint[];
}) {
  const hasKas = kasMonthly.some((m) => m.masuk > 0 || m.keluar > 0);
  const nonZeroAspirasi = aspirasiPie.filter((p) => p.value > 0);

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Bar Chart Arus Kas 6 Bulan Terakhir */}
      <div className="card-osim p-4 sm:p-5 lg:col-span-7">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-sm font-semibold text-[#0F172A]">
              Grafik Arus Kas OSIM (6 Bulan Terakhir)
            </h2>
            <p className="text-xs text-[#64748B]">Perbandingan pemasukan dan pengeluaran bulanan.</p>
          </div>
        </div>

        {!hasKas ? (
          <div className="flex h-[220px] items-center justify-center rounded-lg border border-dashed border-[#E7DFCE] bg-[#FBF9F2] text-center text-xs text-[#64748B]">
            Belum ada transaksi kas untuk ditampilkan pada grafik.
          </div>
        ) : (
          <div className="h-[200px] w-full sm:h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={kasMonthly} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7DFCE" vertical={false} />
                <XAxis dataKey="bulan" tick={{ fontSize: 12, fill: "#57534E" }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={formatCompactRupiah}
                  tick={{ fontSize: 11, fill: "#57534E" }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                />
                <Tooltip
                  formatter={(value) => formatRupiah(Number(value ?? 0))}
                  contentStyle={{
                    borderRadius: "10px",
                    borderColor: "#E7DFCE",
                    backgroundColor: "#FFFDF8",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar dataKey="masuk" name="Pemasukan" fill="#059669" radius={[6, 6, 0, 0]} />
                <Bar dataKey="keluar" name="Pengeluaran" fill="#EF4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Donut Chart Distribusi Status Aspirasi */}
      <div className="card-osim p-4 sm:p-5 lg:col-span-5">
        <div className="mb-3">
          <h2 className="font-heading text-sm font-semibold text-[#0F172A]">
            Proporsi Status Aspirasi
          </h2>
          <p className="text-xs text-[#64748B]">Sebaran tindak lanjut aspirasi siswa.</p>
        </div>

        {nonZeroAspirasi.length === 0 ? (
          <div className="flex h-[220px] items-center justify-center rounded-lg border border-dashed border-[#E7DFCE] bg-[#FBF9F2] text-center text-xs text-[#64748B]">
            Belum ada aspirasi untuk divisualisasikan.
          </div>
        ) : (
          <div className="h-[200px] w-full sm:h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={nonZeroAspirasi}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {nonZeroAspirasi.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => `${Number(value ?? 0)} aspirasi`}
                  contentStyle={{
                    borderRadius: "10px",
                    borderColor: "#E7DFCE",
                    backgroundColor: "#FFFDF8",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
