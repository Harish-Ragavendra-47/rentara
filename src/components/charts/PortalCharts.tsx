import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatINR } from '../../utils/format';

const COLORS = ['#667A3D', '#B7C88A', '#D97706', '#6F776B'];

export const MonthlyCollectionChart: React.FC<{
  data: { month: string; expected: number; collected: number }[];
}> = ({ data }) => (
  <div className="h-64 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E4E8DF" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6F776B' }} axisLine={false} tickLine={false} />
        <YAxis
          tick={{ fontSize: 11, fill: '#6F776B' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
        />
        <Tooltip
          formatter={(val: number) => formatINR(val)}
          contentStyle={{ borderRadius: 12, border: '1px solid #E4E8DF', fontSize: 12 }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="expected" name="Expected Rent" fill="#D5DEC4" radius={[6, 6, 0, 0]} />
        <Bar dataKey="collected" name="Collected Rent" fill="#667A3D" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);

export const IncomeVsExpenseChart: React.FC<{
  data: { month: string; collected: number; expenses: number }[];
}> = ({ data }) => (
  <div className="h-64 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="oliveFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#667A3D" stopOpacity={0.25} />
            <stop offset="95%" stopColor="#667A3D" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="amberFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#D97706" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#D97706" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#E4E8DF" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6F776B' }} axisLine={false} tickLine={false} />
        <YAxis
          tick={{ fontSize: 11, fill: '#6F776B' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
        />
        <Tooltip
          formatter={(val: number) => formatINR(val)}
          contentStyle={{ borderRadius: 12, border: '1px solid #E4E8DF', fontSize: 12 }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Area
          type="monotone"
          dataKey="collected"
          name="Rental Income"
          stroke="#667A3D"
          strokeWidth={2.5}
          fill="url(#oliveFill)"
        />
        <Area
          type="monotone"
          dataKey="expenses"
          name="Property Expenses"
          stroke="#D97706"
          strokeWidth={2}
          fill="url(#amberFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);

export const OccupancyChart: React.FC<{
  data: { name: string; value: number }[];
}> = ({ data }) => (
  <div className="h-64 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={52}
          outerRadius={82}
          paddingAngle={3}
        >
          {data.map((_, idx) => (
            <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E4E8DF', fontSize: 12 }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  </div>
);

export const BuildingCollectionChart: React.FC<{
  data: { name: string; collected: number; pending: number }[];
}> = ({ data }) => (
  <div className="h-64 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E4E8DF" horizontal={false} />
        <XAxis
          type="number"
          tick={{ fontSize: 11, fill: '#6F776B' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
        />
        <YAxis
          type="category"
          dataKey="name"
          width={110}
          tick={{ fontSize: 11, fill: '#1D261D' }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          formatter={(val: number) => formatINR(val)}
          contentStyle={{ borderRadius: 12, border: '1px solid #E4E8DF', fontSize: 12 }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="collected" name="Collected" stackId="a" fill="#667A3D" radius={[0, 0, 0, 0]} />
        <Bar dataKey="pending" name="Pending" stackId="a" fill="#E6A23C" radius={[0, 6, 6, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);

export const AdminGrowthChart: React.FC<{
  data: { month: string; users: number; orgs: number; properties: number; subRevenue: number }[];
  mode: 'growth' | 'revenue';
}> = ({ data, mode }) => (
  <div className="h-64 w-full">
    <ResponsiveContainer width="100%" height="100%">
      {mode === 'revenue' ? (
        <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E4E8DF" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6F776B' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#6F776B' }} axisLine={false} tickLine={false} />
          <Tooltip
            formatter={(val: number) => formatINR(val)}
            contentStyle={{ borderRadius: 12, border: '1px solid #E4E8DF', fontSize: 12 }}
          />
          <Bar dataKey="subRevenue" name="Subscription Revenue (Sample)" fill="#40512A" radius={[6, 6, 0, 0]} />
        </BarChart>
      ) : (
        <LineChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E4E8DF" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6F776B' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#6F776B' }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E4E8DF', fontSize: 12 }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line type="monotone" dataKey="users" name="Users" stroke="#667A3D" strokeWidth={2.5} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="orgs" name="Organisations" stroke="#40512A" strokeWidth={2} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="properties" name="Properties" stroke="#B7C88A" strokeWidth={2.5} dot={{ r: 3 }} />
        </LineChart>
      )}
    </ResponsiveContainer>
  </div>
);
