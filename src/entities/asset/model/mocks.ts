import amazonLogo from '/logos/amazon.png';
import appleLogo from '/logos/apple.svg';
import gazpromLogo from '/logos/gazprom.png';
import lukoilLogo from '/logos/lukoil.svg';
import microsoftLogo from '/logos/microsoft.png';
import mtcLogo from '/logos/mtc.png';
import nvidiaLogo from '/logos/nvidia.png';
import sberLogo from '/logos/sber.png';
import vtbLogo from '/logos/vtb.png';
import yandexLogo from '/logos/yandex.svg';
import minfinLogo from '/logos/minfin.svg';

import type { AssetDetails, PortfolioAsset } from './types';

export let mockAssetDetails: Record<string, AssetDetails> = {
  '1': {
    id: '1',
    category: 'shares',
    name: 'NVIDIA',
    ticker: 'NVDA',
    iconUrl: nvidiaLogo,
    description: 'NVIDIA — лидер в области графических процессоров и инфраструктуры ИИ.',
    currentPrice: 160.5,
    changeAbsolute: 4.2,
    changePercent: 2.69,
    isFavorite: true,
    metrics: {
      marketCap: '3.9 трлн $',
      pe: 65.4,
      dividendYield: 0.03,
      eps: 2.45,
    },
    myPosition: undefined,
  },
  '2': {
    id: '2',
    category: 'shares',
    name: 'ВТБ',
    ticker: 'VTBR',
    iconUrl: vtbLogo,
    description:
      'Банк ВТБ — системообразующий российский банк, головная компания financial группы ВТБ, один из крупнейших участников рынка банковских услуг.',
    currentPrice: 102.45,
    changeAbsolute: 6.85,
    changePercent: 7.17,
    isFavorite: false,
    metrics: {
      marketCap: '1.33 трлн ₽',
      pe: 4.12,
      dividendYield: 0.0,
      eps: 24.85,
    },
    myPosition: {
      amount: 20,
      avgPrice: 95.6,
      totalValue: 2049.0,
      totalChangeAbsolute: 137.0,
      totalChangePercent: 7.17,
    },
  },
  '3': {
    id: '3',
    category: 'shares',
    name: 'Газпром',
    ticker: 'GAZP',
    iconUrl: gazpromLogo,
    description:
      'Газпром — крупнейшая энергетическая компания России и один из крупнейших в мире производителей и экспортеров природного газа.',
    currentPrice: 145.3,
    changeAbsolute: 3.8,
    changePercent: 2.68,
    isFavorite: false,
    metrics: {
      marketCap: '3.2 трлн ₽',
      pe: 3.9,
      dividendYield: 11.5,
      eps: 37.2,
    },
    myPosition: undefined,
  },
  '4': {
    id: '4',
    category: 'shares',
    name: 'Сбербанк',
    ticker: 'SBER',
    iconUrl: sberLogo,
    description:
      'Сбербанк — крупнейший банк России, один из ведущих финансовых институтов в Восточной Европе и ключевой кредитор российской экономики.',
    currentPrice: 327.45,
    changeAbsolute: 36.15,
    changePercent: 12.45,
    isFavorite: false,
    metrics: {
      marketCap: '7,21 трлн ₽',
      pe: 5.21,
      dividendYield: 10.2,
      eps: 62.75,
    },
    myPosition: {
      amount: 10,
      avgPrice: 300.5,
      totalValue: 3274.5,
      totalChangeAbsolute: 269.5,
      totalChangePercent: 8.96,
    },
  },
  '5': {
    id: '5',
    category: 'shares',
    name: 'МТС',
    ticker: 'MTSS',
    iconUrl: mtcLogo,
    description: 'МТС — крупнейший телеком-оператор России.',
    currentPrice: 310,
    changeAbsolute: 4.5,
    changePercent: 1.47,
    isFavorite: false,
    metrics: {
      marketCap: '620 млрд ₽',
      pe: 10.5,
      dividendYield: 9.1,
      eps: 29.4,
    },
    myPosition: undefined,
  },
  '6': {
    id: '6',
    category: 'currency',
    name: 'CNY',
    ticker: 'CNY/RUB',
    description:
      'Китайский юань к российскому рублю. Один из ключевых валютных инструментов в структуре торгов РФ–КНР.',
    currentPrice: 12.85,
    changeAbsolute: 0.14,
    changePercent: 1.1,
    isFavorite: false,
    metrics: {
      marketCap: '—',
      pe: 0.0,
      dividendYield: 0.0,
      eps: 0.0,
    },
    myPosition: undefined,
  },
  '7': {
    id: '7',
    category: 'bonds',
    name: 'ОФЗ 26241',
    ticker: 'SU26241RMFS8',
    iconUrl: minfinLogo,
    description:
      'Облигации Федерального Займа (ОФЗ) с постоянным купонным доходом. Эмитентом выступает Министерство финансов РФ, что делает данный актив одним из самых низкорисковых инструментов в рублевой зоне.',
    currentPrice: 1024.35,
    changeAbsolute: -25.6,
    changePercent: -2.44,
    isFavorite: false,
    metrics: {
      marketCap: '750 млрд ₽',
      pe: 0.0,
      dividendYield: 9.5,
      eps: 0.0,
    },
    myPosition: {
      amount: 15,
      avgPrice: 1050.0,
      totalValue: 15365.25,
      totalChangeAbsolute: -384.75,
      totalChangePercent: -2.44,
    },
  },
  '8': {
    id: '8',
    category: 'bonds',
    name: 'Золото',
    ticker: 'GLDRUB_TOM',
    description:
      'Биржевое золото на Московской бирже с расчетами «завтра». Традиционный защитный актив, стоимость которого привязана к мировым ценам на тройскую унцию драгоценного металла.',
    currentPrice: 6840.2,
    changeAbsolute: -54.3,
    changePercent: -0.79,
    isFavorite: false,
    metrics: {
      marketCap: '—',
      pe: 0.0,
      dividendYield: 0.0,
      eps: 0.0,
    },
    myPosition: undefined,
  },
  '9': {
    id: '9',
    category: 'shares',
    name: 'Apple Inc.',
    ticker: 'AAPL',
    iconUrl: appleLogo,
    invertOnDark: true,
    description:
      'Apple Inc. — американская корпорация, один из мировых лидеров в области производства потребительской электроники, программного обеспечения и цифровых услуг.',
    currentPrice: 17884.2,
    changeAbsolute: 875.5,
    changePercent: 5.2,
    isFavorite: true,
    metrics: {
      marketCap: '2.95 трлн $',
      pe: 28.4,
      dividendYield: 0.55,
      eps: 6.13,
    },
    myPosition: undefined,
  },
  '10': {
    id: '10',
    category: 'shares',
    name: 'Лукойл',
    ticker: 'LKOH',
    iconUrl: lukoilLogo,
    description: 'Лукойл — одна из крупнейших частных нефтяных компаний России.',
    currentPrice: 7600,
    changeAbsolute: 120,
    changePercent: 1.6,
    isFavorite: false,
    metrics: {
      marketCap: '5.6 трлн ₽',
      pe: 6.2,
      dividendYield: 11.2,
      eps: 1225,
    },
    myPosition: undefined,
  },
  '11': {
    id: '11',
    category: 'etf',
    name: 'SPDR S&P 500 ETF',
    ticker: 'SPY',
    description:
      'SPDR S&P 500 ETF Trust — старейший и один из самых ликвидных биржевых фондов в мире, который с высокой точностью отслеживает индекс S&P 500, включающий акции 500 крупнейших компаний США.',
    currentPrice: 50123.5,
    changeAbsolute: 1120.0,
    changePercent: 2.29,
    isFavorite: false,
    metrics: {
      marketCap: '502 млрд $',
      pe: 24.1,
      dividendYield: 1.32,
      eps: 0.0,
    },
    myPosition: {
      amount: 3,
      avgPrice: 49000.0,
      totalValue: 150370.5,
      totalChangeAbsolute: 3370.5,
      totalChangePercent: 2.29,
    },
  },
  '12': {
    id: '12',
    category: 'shares',
    name: 'Amazon',
    ticker: 'AMZN',
    iconUrl: amazonLogo,
    description: 'Amazon — крупнейший в мире e-commerce и облачный провайдер (AWS).',
    currentPrice: 225.3,
    changeAbsolute: 3.5,
    changePercent: 1.58,
    isFavorite: false,
    metrics: {
      marketCap: '2.3 трлн $',
      pe: 40.2,
      dividendYield: 0,
      eps: 5.6,
    },
    myPosition: undefined,
  },
  '13': {
    id: '13',
    category: 'currency',
    name: 'USD',
    ticker: 'USD/RUB',
    description:
      'Доллар США по отношению к российскому рублю на Московской бирже. Ключевой валютный инструмент для диверсификации портфеля и защиты от девальвационных рисков.',
    currentPrice: 92.3,
    changeAbsolute: 1.26,
    changePercent: 1.39,
    isFavorite: true,
    metrics: {
      marketCap: '—',
      pe: 0.0,
      dividendYield: 0.0,
      eps: 0.0,
    },
    myPosition: {
      amount: 1000,
      avgPrice: 90.5,
      totalValue: 92300.0,
      totalChangeAbsolute: 1800.0,
      totalChangePercent: 1.39,
    },
  },
  '14': {
    id: '14',
    category: 'shares',
    name: 'Яндекс',
    ticker: 'YDEX',
    iconUrl: yandexLogo,
    description:
      'Яндекс — ведущая российская IT-компания, развивающая поисковую систему, экосистему сервисов (Такси, Доставка, Маркет, Плюс) и технологии искусственного интеллекта.',
    currentPrice: 4120.5,
    changeAbsolute: 145.2,
    changePercent: 3.65,
    isFavorite: false,
    metrics: {
      marketCap: '1.48 трлн ₽',
      pe: 18.3,
      dividendYield: 1.9,
      eps: 225.1,
    },
    myPosition: undefined,
  },
  '15': {
    id: '15',
    category: 'shares',
    name: 'Microsoft',
    ticker: 'MSFT',
    iconUrl: microsoftLogo,
    description:
      'Microsoft — глобальная технологическая компания, лидер в области облачных вычислений, ПО и корпоративных сервисов.',
    currentPrice: 505.2,
    changeAbsolute: 6.8,
    changePercent: 1.36,
    isFavorite: true,
    metrics: {
      marketCap: '3.75 трлн $',
      pe: 32.1,
      dividendYield: 0.7,
      eps: 15.8,
    },
    myPosition: undefined,
  },
};

export const updateMockAssetDetail = (assetId: string, updatedAsset: AssetDetails) => {
  mockAssetDetails = {
    ...mockAssetDetails,
    [assetId]: updatedAsset,
  };
};

export const getMockPortfolioAssets = (): PortfolioAsset[] => {
  return Object.values(mockAssetDetails)
    .filter((asset) => asset.myPosition !== undefined)
    .map((asset) => {
      const position = asset.myPosition!;
      return {
        id: asset.id,
        category: asset.category,
        name: asset.name,
        iconUrl: asset.iconUrl,
        amount: asset.category === 'currency' ? `${position.amount} $` : `${position.amount} шт.`,
        avgPrice: position.avgPrice,
        currentPrice: asset.currentPrice,
        totalValue: position.totalValue,
        changePercent: position.totalChangePercent,
      };
    });
};
