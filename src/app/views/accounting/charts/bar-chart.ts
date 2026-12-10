import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnChanges,
} from '@angular/core';

export interface ChartSeries {
  name: string;
  color: string;
  values: number[];
}

interface ChartTick {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  labelX: number;
  labelY: number;
  label: string;
  anchor: 'end' | 'middle';
}

interface ChartBar {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  tip: string;
}

interface ChartText {
  x: number;
  y: number;
  text: string;
  anchor: 'end' | 'middle';
}

interface ChartDot {
  x: number;
  y: number;
  tip: string;
}

interface ChartLayout {
  width: number;
  height: number;
  ticks: ChartTick[];
  bars: ChartBar[];
  labels: ChartText[];
  linePoints: string;
  lineDots: ChartDot[];
}

@Component({
  selector: 'llion-bar-chart',
  templateUrl: './bar-chart.html',
  styleUrls: ['./bar-chart.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class BarChartComponent implements OnChanges {
  @Input() labels: string[] = [];
  @Input() series: ChartSeries[] = [];
  @Input() line: ChartSeries | null = null;
  @Input() horizontal = false;
  @Input() barColors: string[] | null = null;
  @Input() ariaLabel = 'gráfico';

  layout: ChartLayout | null = null;
  legend: { name: string; color: string }[] = [];

  ngOnChanges(): void {
    const labels = this.labels ?? [];
    const series = this.series ?? [];
    this.layout = buildLayout(
      labels,
      series,
      this.horizontal ? null : this.line,
      this.horizontal,
      this.barColors
    );
    if (this.barColors?.length && series.length === 1) {
      this.legend = labels.map((label, index) => ({
        name: label,
        color: this.barColors?.[index] ?? series[0].color,
      }));
      return;
    }
    const items = series.map((item) => ({
      name: item.name,
      color: item.color,
    }));
    if (!this.horizontal && this.line?.name) {
      items.push({ name: this.line.name, color: this.line.color });
    }
    this.legend = items.filter((item) => item.name);
  }
}

function buildLayout(
  labels: string[],
  series: ChartSeries[],
  line: ChartSeries | null,
  horizontal: boolean,
  barColors: string[] | null
): ChartLayout | null {
  if (!labels.length || !series.length) {
    return null;
  }

  const values = series.flatMap((item) => item.values.map(asNumber));
  if (line) {
    values.push(...line.values.map(asNumber));
  }
  let min = Math.min(0, ...values);
  let max = Math.max(0, ...values);
  if (min === max) {
    max = min + 1;
  }
  const span = max - min;

  return horizontal
    ? horizontalLayout(labels, series, barColors, min, max, span)
    : verticalLayout(labels, series, line, barColors, min, max, span);
}

function verticalLayout(
  labels: string[],
  series: ChartSeries[],
  line: ChartSeries | null,
  barColors: string[] | null,
  min: number,
  max: number,
  span: number
): ChartLayout {
  const width = 680;
  const height = 250;
  const pad = { l: 56, r: 12, t: 12, b: 32 };
  const plotW = width - pad.l - pad.r;
  const plotH = height - pad.t - pad.b;
  const yOf = (value: number) => pad.t + ((max - value) / span) * plotH;
  const groupW = plotW / labels.length;
  const seriesCount = series.length;
  const barW = Math.max(
    4,
    Math.min(22, (groupW * 0.7 - 2 * (seriesCount - 1)) / seriesCount)
  );
  const bars: ChartBar[] = [];
  const texts: ChartText[] = [];

  labels.forEach((label, index) => {
    const groupX = pad.l + index * groupW;
    const used = barW * seriesCount + 2 * (seriesCount - 1);
    const start = groupX + (groupW - used) / 2;
    series.forEach((item, seriesIndex) => {
      const value = asNumber(item.values[index]);
      const y0 = yOf(0);
      const y1 = yOf(value);
      bars.push({
        x: start + seriesIndex * (barW + 2),
        y: Math.min(y0, y1),
        width: barW,
        height: value === 0 ? 0 : Math.max(1, Math.abs(y1 - y0)),
        color: barColors?.[index] ?? item.color,
        tip: `${label} · ${item.name}: ${formatAmount(value)}`,
      });
    });
    texts.push({
      x: groupX + groupW / 2,
      y: height - 10,
      text: clip(label, 8),
      anchor: 'middle',
    });
  });

  const lineDots: ChartDot[] = [];
  const lineCoords: string[] = [];
  if (line) {
    labels.forEach((label, index) => {
      const value = asNumber(line.values[index]);
      const x = pad.l + index * groupW + groupW / 2;
      const y = yOf(value);
      lineCoords.push(`${x},${y}`);
      lineDots.push({
        x,
        y,
        tip: `${label} · ${line.name}: ${formatAmount(value)}`,
      });
    });
  }

  return {
    width,
    height,
    ticks: verticalTicks(min, max, yOf, pad.l, width - pad.r),
    bars,
    labels: texts,
    linePoints: lineCoords.join(' '),
    lineDots,
  };
}

function horizontalLayout(
  labels: string[],
  series: ChartSeries[],
  barColors: string[] | null,
  min: number,
  max: number,
  span: number
): ChartLayout {
  const width = 720;
  const rowH = 32;
  const pad = { l: 148, r: 16, t: 8, b: 28 };
  const height = pad.t + pad.b + labels.length * rowH;
  const plotW = width - pad.l - pad.r;
  const xOf = (value: number) => pad.l + ((value - min) / span) * plotW;
  const seriesCount = series.length;
  const barH = Math.max(4, Math.min(14, (rowH * 0.7) / seriesCount));
  const bars: ChartBar[] = [];
  const texts: ChartText[] = [];

  labels.forEach((label, index) => {
    const rowY = pad.t + index * rowH;
    const used = barH * seriesCount + 2 * (seriesCount - 1);
    const start = rowY + (rowH - used) / 2;
    series.forEach((item, seriesIndex) => {
      const value = asNumber(item.values[index]);
      const x0 = xOf(0);
      const x1 = xOf(value);
      bars.push({
        x: Math.min(x0, x1),
        y: start + seriesIndex * (barH + 2),
        width: value === 0 ? 0 : Math.max(1, Math.abs(x1 - x0)),
        height: barH,
        color: barColors?.[index] ?? item.color,
        tip: `${label} · ${item.name}: ${formatAmount(value)}`,
      });
    });
    texts.push({
      x: pad.l - 8,
      y: rowY + rowH / 2 + 4,
      text: clip(label, 22),
      anchor: 'end',
    });
  });

  return {
    width,
    height,
    ticks: horizontalTicks(min, max, xOf, pad.t, height - pad.b),
    bars,
    labels: texts,
    linePoints: '',
    lineDots: [],
  };
}

function verticalTicks(
  min: number,
  max: number,
  yOf: (value: number) => number,
  x1: number,
  x2: number
): ChartTick[] {
  return steps(min, max).map((value) => ({
    x1,
    x2,
    y1: yOf(value),
    y2: yOf(value),
    labelX: x1 - 6,
    labelY: yOf(value) + 4,
    label: axisNumber(value),
    anchor: 'end' as const,
  }));
}

function horizontalTicks(
  min: number,
  max: number,
  xOf: (value: number) => number,
  y1: number,
  y2: number
): ChartTick[] {
  return steps(min, max).map((value) => ({
    x1: xOf(value),
    x2: xOf(value),
    y1,
    y2,
    labelX: xOf(value),
    labelY: y2 + 16,
    label: axisNumber(value),
    anchor: 'middle' as const,
  }));
}

function steps(min: number, max: number): number[] {
  const count = 4;
  const values: number[] = [];
  for (let index = 0; index <= count; index += 1) {
    values.push(min + ((max - min) * index) / count);
  }
  return values;
}

function asNumber(value: number | null | undefined): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function axisNumber(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(1)}M`;
  }
  if (abs >= 10_000) {
    return `${sign}${(abs / 1000).toFixed(abs >= 100_000 ? 0 : 1)}k`;
  }
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(
    value
  );
}

function formatAmount(value: number): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function clip(text: string, max: number): string {
  const value = (text ?? '').trim();
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}
