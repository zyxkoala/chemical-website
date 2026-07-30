import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import type { LocalizedProduct } from '@/types/product';

export function SpecsPanel({ product }: { product: LocalizedProduct }) {
  const t = useTranslations('productDetail');
  const hasMethodStandard = product.specs.some(spec => spec.methodStandard);
  const specTable = product.specTable;

  return (
    <div className="bg-white border border-border-light rounded-card p-8">
      <h2 className="text-card-title text-navy-deep mb-6">{t('specsHeading')}</h2>
      {specTable ? (
        <div className="overflow-x-auto">
          {specTable.title ? (
            <p className="mb-4 text-body font-semibold text-navy-deep">{specTable.title}</p>
          ) : null}
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr>
                {specTable.columns.map((column, i) => (
                  <th
                    key={i}
                    className="border border-border-light bg-gray-light/20 px-4 py-3 text-body font-semibold text-gray-body"
                  >
                    <FormattedUnitText value={column} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {specTable.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => {
                    if (cell.skip) return null;

                    return (
                      <td
                        key={cellIndex}
                        rowSpan={cell.rowSpan}
                        colSpan={cell.colSpan}
                        className="border border-border-light px-4 py-3 align-middle text-body text-navy-deep"
                      >
                        <FormattedUnitText value={cell.value} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : hasMethodStandard ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border-light">
                <th className="py-3 pr-4 text-body font-semibold text-gray-body">
                  {t('specTable.standard')}
                </th>
                <th className="py-3 pr-4 text-body font-semibold text-gray-body">
                  {t('specTable.value')}
                </th>
                <th className="py-3 text-body font-semibold text-gray-body">
                  {t('specTable.methodStandard')}
                </th>
              </tr>
            </thead>
            <tbody>
              {product.specs.map((spec, i) => (
                <tr key={i} className="border-b border-border-light last:border-b-0">
                  <th scope="row" className="py-4 pr-4 align-top text-body font-normal text-gray-body">
                    <FormattedUnitText value={spec.label} />
                  </th>
                  <td className="py-4 pr-4 align-top text-body text-navy-deep">
                    <FormattedUnitText value={formatSpecValue(spec.value)} />
                  </td>
                  <td className="py-4 align-top text-body text-navy-deep">
                    <FormattedUnitText value={spec.methodStandard ?? ''} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <dl className="divide-y divide-border-light">
          {product.specs.map((spec, i) => (
            <div key={i} className="grid grid-cols-2 gap-4 py-3">
              <dt className="text-body text-gray-body">
                <FormattedUnitText value={spec.label} />
              </dt>
              <dd className="text-body text-navy-deep">
                <FormattedUnitText value={formatSpecValue(spec.value)} />
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function formatSpecValue(value: string) {
  const zhMatch = value.match(/^指标：(.+)；结果：(.+)$/);
  if (zhMatch) {
    const [, limit, result] = zhMatch;
    if (!limit || !result) {
      return value;
    }

    if (limit === '报告') {
      return `检测结果：${result}（质量指标：报告）`;
    }

    return `质量指标：${limit}；检测结果：${result}`;
  }

  const enMatch = value.match(/^Limit: (.+); Result: (.+)$/);
  if (enMatch) {
    const [, limit, result] = enMatch;
    if (!limit || !result) {
      return value;
    }

    if (limit.toLowerCase() === 'report' || limit === '报告') {
      return `Result: ${result} (Limit: report)`;
    }
  }

  return value;
}

function FormattedUnitText({ value }: { value: string }) {
  const parts: ReactNode[] = [];
  const unitPattern = /(cm|m)([23])|((?:cm|m)[²³])/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = unitPattern.exec(value)) !== null) {
    if (match.index > lastIndex) {
      parts.push(value.slice(lastIndex, match.index));
    }

    if (match[1] && match[2]) {
      parts.push(
        <span key={match.index}>
          {match[1]}
          <sup>{match[2]}</sup>
        </span>,
      );
    } else {
      const unit = match[3] ?? '';
      parts.push(
        <span key={match.index}>
          {unit.slice(0, -1)}
          <sup>{unit.endsWith('²') ? '2' : '3'}</sup>
        </span>,
      );
    }

    lastIndex = unitPattern.lastIndex;
  }

  if (lastIndex < value.length) {
    parts.push(value.slice(lastIndex));
  }

  return <>{parts}</>;
}
