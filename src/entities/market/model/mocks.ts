import type {
  MarketIndicatorItem,
  MarketNewsItem,
  MarketReportItem,
  MarketSentiment,
} from './types';

import yandexImage from '/news/yandex.jpg';
import nvidiaImage from '/news/nvidia.jpg';
import appleImage from '/news/apple.jpg';

export const marketSentimentMock: MarketSentiment = {
  value: 67,
  status: 'Позитивно',
  description: 'Индекс страха и жадности показывает умеренный оптимизм на рынке',
  yesterdayValue: 61,
};

export const marketNews: MarketNewsItem[] = [
  {
    id: 'mn-1',
    assetId: '9',
    title: 'Apple отчиталась о рекордной выручке за второй квартал благодаря росту сервисов',
    source: 'Эксперт',
    sourceUrl: 'https://expert.ru/news/apple-otchitalas-o-rekordnoy-vyruchke-za-kvartal',
    timeAgo: '2 ч назад',
    imageUrl: appleImage,
  },
  {
    id: 'mn-2',
    assetId: '1',
    title: 'Капитализация NVIDIA превысила исторический максимум на фоне спроса на новые ИИ-чипы',
    source: 'РБК Инвестиции',
    sourceUrl: 'https://www.rbc.ru/quote/news/article/686e72379a7947ccc74b056c',
    timeAgo: '5 ч назад',
    imageUrl: nvidiaImage,
  },
  {
    id: 'mn-3',
    assetId: '14',
    title: '«Яндекс» планирует запуск виртуального оператора...',
    source: 'Коммерсантъ',
    sourceUrl: 'https://www.kommersant.ru/doc/8604898',
    timeAgo: '7 ч назад',
    imageUrl: yandexImage,
  },
];

export const marketReports: MarketReportItem[] = [
  {
    id: 'mr-1',
    assetId: '1',
    date: '20 мая',
    url: 'https://nvidianews.nvidia.com/news/nvidia-announces-financial-results-for-first-quarter-fiscal-2027',
  },
  {
    id: 'mr-2',
    assetId: '2',
    date: '25 июня',
    url: 'https://www.vtb.ru/about/press/news/?id=212121',
  },
  {
    id: 'mr-3',
    assetId: '14',
    date: '28 апреля',
    url: 'https://yastatic.net/s3/ir-docs/docs/2026/847f189a3b090d07d2c9125d942f2de2/1Q25_Press_Release_ENG_short_942f.pdf',
  },
  {
    id: 'mr-4',
    assetId: '9',
    date: '4 июня',
    url: 'https://www.apple.com/newsroom/2026/06/app-store-ecosystem-reaches-1-point-4-trillion-usd-as-developers-thrive-globally/',
  },
  {
    id: 'mr-5',
    assetId: '12',
    date: '29 апреля',
    url: 'https://ir.aboutamazon.com/news-release/news-release-details/2026/Amazon-com-Announces-First-Quarter-Results/default.aspx',
  },
];

export const rawMarketIndicators: MarketIndicatorItem[] = [
  {
    id: 'ind-1',
    name: 'МосБиржа',
    currentPrice: 3214.56,
    changePercent: 1.24,
    sparklineData: [
      { timestamp: '1', value: 3175.19 },
      { timestamp: '2', value: 3120.0 },
      { timestamp: '3', value: 3150.0 },
      { timestamp: '4', value: 3080.0 },
      { timestamp: '5', value: 3260.0 },
      { timestamp: '6', value: 3214.56 },
    ],
  },
  {
    id: 'ind-2',
    name: 'S&P 500',
    currentPrice: 5308.15,
    changePercent: 0.89,
    sparklineData: [
      { timestamp: '1', value: 5261.32 },
      { timestamp: '2', value: 5100.0 },
      { timestamp: '3', value: 5240.0 },
      { timestamp: '4', value: 5210.0 },
      { timestamp: '5', value: 5290.0 },
      { timestamp: '6', value: 5308.15 },
    ],
  },
  {
    id: 'ind-3',
    name: 'NASDAQ 100',
    currentPrice: 18743.12,
    changePercent: 1.15,
    sparklineData: [
      { timestamp: '1', value: 18530.02 },
      { timestamp: '2', value: 18200.0 },
      { timestamp: '3', value: 18900.0 },
      { timestamp: '4', value: 18300.0 },
      { timestamp: '5', value: 18850.0 },
      { timestamp: '6', value: 18743.12 },
    ],
  },
  {
    id: 'ind-4',
    name: 'Нефть Brent',
    currentPrice: 82.45,
    changePercent: -0.35,
    sparklineData: [
      { timestamp: '1', value: 82.74 },
      { timestamp: '2', value: 86.5 },
      { timestamp: '3', value: 85.0 },
      { timestamp: '4', value: 84.2 },
      { timestamp: '5', value: 81.0 },
      { timestamp: '6', value: 82.45 },
    ],
  },
  {
    id: '8',
    name: 'Золото',
    currentPrice: -1,
    changePercent: -1,
    sparklineData: [
      { timestamp: '1', value: 2404.41 },
      { timestamp: '2', value: 2320.0 },
      { timestamp: '3', value: 2310.0 },
      { timestamp: '4', value: 2350.0 },
      { timestamp: '5', value: 2365.0 },
      { timestamp: '6', value: 2385.4 },
    ],
  },
];
