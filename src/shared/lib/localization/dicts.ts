export const dicts = {
  ru: {
    sidebar: {
      logo: 'Мой Портфель',
      dashboard: 'Дашборд',
      portfolio: 'Портфель',
      markets: 'Рынки',
      analytics: 'Аналитика',
      operations: 'Операции',
      calendar: 'Календарь',
      notifications: 'Уведомления',
      profile: 'Профиль',
      more: 'Ещё',
      guest: 'Гость',
    },
    dashboard: {
      title: 'Дашборд',
      description: 'Обзор вашего портфеля и активов',
      investmentAccount: 'Инвестиционный счет',
      regularAccount: 'Обычный счет',
      portfolioValue: 'Стоимость портфеля',
      assetAllocation: 'Распределение активов',
      total: 'всего',
      errors: {
        title: 'Счета не найдены',
        description: 'У вас пока нет активных инвестиционных или лицевых счетов.',
      },
      assets: {
        stocks: 'Акции',
        etf: 'ETF',
        bonds: 'Облигации',
        currency: 'Валюта',
      },
      periods: {
        title: 'Период графика',
        day: '1Д',
        week: '1Н',
        month: '1М',
        year: '1Г',
      },
      tooltip: {
        cost: 'Стоимость портфеля',
        change: 'Изменения за период',
      },
      recentOperations: {
        title: 'Последние операции',
        viewAll: 'Все операции',
      },
      dailyChange: {
        title: 'Изменение за день',
        profit: 'Прибыль',
        dailyIncome: 'Доход за день',
        dailyLoss: 'Убыток за день',
        dividends: 'Дивиденды',
      },
    },
    portfolio: {
      title: 'Портфель',
      description: 'Ваши активы',
      investmentAccount: 'Инвестиционный счет',
      addAsset: 'Добавить актив',
      searchPlaceholder: 'Поиск инструмента или тикеров',
      emptyTitle: 'Активы не найдены',
      searchEmptyDesc: 'Попробуйте изменить поисковый запрос',
      categoryEmptyDesc: 'В данной категории портфеля пока нет доступных активов',
      withdrawModal: {
        title: 'Вывод средств',
        description: 'Выведите деньги с обычного счета на удобный способ',
        labels: {
          accountFrom: 'Откуда',
          methodTo: 'Куда',
          amount: 'Сумма вывода',
        },
        tabs: {
          card: 'Банковская карта',
          sbp: 'СБП',
          accountNumber: 'По номеру счета',
        },
        placeholders: {
          cardNumber: '0000 0000 0000 0000',
          expiry: 'ММ/ГГ',
          cvc: 'CVC',
          phone: '+7 (999) 000-00-00',
        },
        checkboxes: {
          saveCard: 'Запомнить карту для будущих выводов',
        },
        tabDescriptions: {
          accountNumber: 'Перевод по банковским реквизитам счета (1-3 рабочих дня).',
        },
        buttons: {
          cancel: 'Отмена',
          submit: 'Вывести',
          all: 'Все',
        },
        info: {
          commission: 'Комиссия',
          willGet: 'Вы получите',
          timing: 'Обычно деньги приходят в течение 5–30 минут.',
        },
        securityNote: 'Все транзакции защищены и зашифрованы согласно стандартам безопасности.',
        validation: {
          checkFields: 'Пожалуйста, проверьте корректность заполненных полей',
          amountMinCommission: 'Сумма вывода должна быть больше комиссии',
          invalidCode: 'Неверный код',
        },
        notifications: {
          successTitle: 'Заявка на вывод создана',
          successDesc: 'Успешно отправлен запрос на вывод {amount}',
          errorTitle: 'Ошибка вывода',
          errorDesc: 'Не удалось выполнить вывод средств. Попробуйте позже.',
        },
        errors: {
          minAmount: 'Сумма должна быть больше 0',
          cardNumberInvalid: 'Введите полный номер карты',
          expiryInvalid: 'Укажите срок в формате ММ/ГГ',
          cvcInvalid: 'CVC должен состоять из 3 цифр',
          phoneRequired: 'Введите номер телефона',
          phoneInvalid: 'Введите корректный номер телефона',
          bankRequired: 'Выберите банк',
        },
        verification: {
          selectMethodTitle: 'Подтверждение операции',
          selectMethodDesc:
            'Для подтверждения вывода необходимо пройти дополнительную проверку безопасности.',
          pinTitle: 'PIN-код',
          pinDesc: 'Использовать PIN-код приложения',
          twoFactorTitle: 'Двухфакторная аутентификация',
          twoFactorDesc: 'Код из приложения-аутентификатора',
          enterPinTitle: 'Подтверждение PIN-кодом',
          enter2faTitle: 'Подтверждение через 2FA',
          enterPinDesc: 'Введите 6-значный PIN-код для подтверждения',
          enter2faDesc: 'Введите 6-значный код из приложения-аутентификатора',
          attemptsLeft: 'Осталось попыток:',
          lastAttempt: 'Это последняя попытка',
        },
        rejected: {
          title: 'Операция отклонена',
          descHeader: 'Вы три раза ввели неверный код.',
          descSub: 'Для безопасности операция отклонена.',
        },
      },
      topUpModal: {
        title: 'Пополнение счета',
        description: 'Пополните обычный счет удобным способом',
        labels: {
          account: 'Куда',
          method: 'Способ пополнения',
          amount: 'Сумма пополнения',
        },
        tabs: {
          card: 'Банковская карта',
          sbp: 'СБП',
          accountNumber: 'По номеру счета',
        },
        placeholders: {
          cardNumber: '•••• •••• •••• ••••',
          expiry: 'ММ/ГГ',
          cvc: 'CVC',
        },
        tabDescriptions: {
          sbp: 'После нажатия «Пополнить» вы будете перенаправлены в приложение банка для оплаты через СБП.',
          accountNumber:
            'Переведите средства по реквизитам счета из вашего банковского приложения.',
        },
        checkboxes: {
          saveCard: 'Сохранить карту для будущих операций',
        },
        securityNote: 'Все транзакции защищены и зашифрованы согласно стандартам безопасности.',
        buttons: {
          cancel: 'Отмена',
          submit: 'Пополнить',
        },
        notifications: {
          successTitle: 'Успешно',
          successDesc: 'Счет успешно пополнен на {amount}',
          errorTitle: 'Ошибка',
          errorDesc: 'Не удалось пополнить счет',
        },
        validation: {
          checkFields: 'Проверьте правильность введенных данных',
        },
        errors: {
          accountRequired: 'Выберите счет',
          minAmount: 'Сумма должна быть больше 0',
          cardNumberInvalid: 'Введите полный номер карты',
          expiryInvalid: 'Укажите срок в формате ММ/ГГ',
          cvcInvalid: 'CVC должен состоять из 3 цифр',
        },
      },
      tabs: {
        title: 'Категории активов',
        all: 'Все',
        favorites: 'Избранное',
        stocks: 'Акции',
        etf: 'ETF',
        bonds: 'Облигации',
        currency: 'Валюта',
      },
      table: {
        asset: 'Актив',
        quantity: 'Количество',
        averagePrice: 'Средняя цена',
        currentPrice: 'Текущая цена',
        value: 'Стоимость',
        change: 'Изменение',
      },
      transferModal: {
        title: 'Перевод',
        subtitle: 'Перевод между вашими счетами',
        from: 'Откуда',
        to: 'Куда',
        amount: 'Сумма перевода',
        available: 'Доступно для перевода:',
        infoText: 'Перевод между счетами занимает несколько секунд и не облагается комиссией.',
        action: 'Перевести',
        validation: {
          minAmount: 'Сумма перевода должна быть больше нуля',
          insufficientFunds: 'Недостаточно средств на счете списания',
          sameAccount: 'Выберите разные счета для перевода',
        },
      },
    },
    markets: {
      title: 'Рынки',
      description: 'Обзор рынков и котировок',
      searchPlaceholder: 'Поиск инструмента или тикеров',
      emptyTitle: 'Активы не найдены',
      searchEmptyDesc: 'Попробуйте изменить поисковый запрос',
      categoryEmptyDesc: 'В данной категории рынка пока нет доступных активов',
      emptyFavoritesDesc: 'Добавьте интересующие вас инструменты в избранное для быстрого доступа',
      tabs: {
        title: 'Категории рынков',
        all: 'Все',
        favorites: 'Избранное',
        stocks: 'Акции',
        etf: 'ETF',
        bonds: 'Облигации',
        currency: 'Валюта',
      },
      table: {
        instrument: 'Инструмент',
        price: 'Цена',
        change: 'Изменение',
        chart: 'График',
      },
    },
    analytics: {
      title: 'Аналитика',
      description: 'Ключевые идеи и рыночные сигналы',
      marketSentiment: {
        title: 'Настроение рынка',
        sentiments: {
          description: {
            low: 'Индекс страха и жадности показывает низкий оптимизм на рынке',
            medium: 'Индекс страха и жадности показывает средний оптимизм на рынке',
            high: 'Индекс страха и жадности показывает умеренный оптимизм на рынке',
            extreme: 'Индекс страха и жадности показывает отличный оптимизм на рынке',
          },
          total: {
            low: 'Слабо',
            medium: 'Нормально',
            high: 'Позитивно',
            extreme: 'Замечательно',
          },
        },
      },
      topGainers: 'Лидеры роста',
      companyReports: 'Отчеты компаний',
      mainNews: 'Главные новости',
      marketIndicators: 'Индикаторы рынка',
    },
    operations: {
      title: 'Операции',
      description: 'История всех ваших операций',
      searchPlaceholder: 'Поиск по операциям',
      filtersButton: 'Фильтры',
      cards: {
        all: 'Все операции',
        buys: 'Покупки',
        sells: 'Продажи',
        commissions: 'Комиссии',
        selectedPeriod: 'за выбранный период',
        totalAmount: 'на сумму',
        paid: 'уплачено',
      },
      table: {
        id: 'ID операции',
        account: 'Счёт',
        time: 'Время',
        name: 'Название',
        quantity: 'Количество',
        price: 'Цена',
        total: 'Итого',
        accounts: {
          investment: 'Инвестиционный',
          regular: 'Обычный',
        },
        types: {
          deposit: 'Пополнение счета',
          withdraw: 'Вывод средств',
          transfer: 'Перевод на другой счёт',
        },
      },
      filters: {
        title: 'Фильтры',
        period: {
          title: 'Период',
          today: 'Сегодня',
          yesterday: 'Вчера',
          week: 'Неделя',
          month: 'Месяц',
          quarter: 'Квартал',
          year: 'Год',
          custom: 'Произвольный период',
        },
        type: {
          title: 'Тип операции',
          buy: 'Покупка',
          sell: 'Продажа',
          dividends: 'Дивиденды',
          deposit: 'Пополнение',
          withdraw: 'Вывод',
          transfer: 'Перевод',
        },
        instruments: {
          title: 'Инструменты',
          stocks: 'Акции',
          funds: 'Фонды',
          bonds: 'Облигации',
          currency: 'Валюта',
        },
        amount: {
          title: 'Сумма операции',
          from: 'от',
          to: 'до',
        },
        actions: {
          reset: 'Сбросить',
          apply: 'Применить',
        },
        errors: {
          amountOrder: 'Минимальная сумма не может быть больше максимальной',
          dateOrder: 'Дата начала не может быть позже даты окончания',
        },
      },
    },
    assetDetails: {
      back: 'Назад',
      actions: {
        buy: 'Покупка',
        sell: 'Продажа',
        buyAction: 'Купить',
        sellAction: 'Продать',
        removeFromFavorites: 'Удалить из избранного',
        addToFavorites: 'Добавить в избранное',
      },
      chartTitle: 'Цена',
      inPortfolio: {
        title: 'В портфеле',
        averagePrice: 'Средняя цена',
        currentPrice: 'Текущая цена',
        positionValue: 'Стоимость позиции',
        change: 'Изменение',
        assetNotFoundInPortfolio: {
          title: 'Актива нет в портфеле',
          description: 'Вы еще не приобрели этот актив.',
        },
      },
      about: {
        title: 'О компании',
      },
      indicators: {
        title: 'Основные показатели',
        marketCap: 'Рыночная капитализация',
        pe: 'P/E',
        dividendYield: 'Дивидендная доходность',
        eps: 'EPS',
      },
      tradeModal: {
        titleBuy: 'Покупка актива',
        titleSell: 'Продажа актива',
        operationType: 'Тип операции',
        quantity: 'Количество',
        inPortfolioCount: 'В портфеле:',
        commission: 'Комиссия ≈',
        orderCost: 'Стоимость ордера',
        total: 'Итого',
        availableFunds: 'Доступно средств',
        availableInPortfolio: 'Доступно в портфеле',
        validation: {
          minQuantity: 'Введите количество больше 0',
          insufficientFunds: 'Недостаточно средств на инвестиционном счете',
          insufficientAssets: 'Недостаточно активов для продажи',
        },
        notifications: {
          successBuyTitle: 'Активы {name} куплены',
          successSellTitle: 'Активы {name} проданы',
          successDescription: 'Сделка на сумму',
          errorTitle: 'Ошибка сделки',
          errorDescription: 'Недостаточно средств на балансе или сервер недоступен',
        },
      },
    },
    calendar: {
      title: 'Календарь',
      description: 'События, влияющие на ваш портфель',
      viewModes: {
        month: 'Месяц',
        week: 'Неделя',
      },
      typeNames: {
        coupons: 'Выплата',
        dividends: 'Дивиденды',
        reports: 'Отчёт',
        meetings: 'Совет',
        ipo: 'IPO',
      },
      weekDays: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
      noEvents: {
        title: 'Нет событий',
        description: 'На сегодняшний день ничего не запланировано',
      },
      categories: {
        title: 'КАТЕГОРИИ СОБЫТИЙ',
        items: {
          dividends: 'Дивиденды',
          coupons: 'Купоны',
          reports: 'Отчеты компаний',
          meetings: 'Заседания',
          ipo: 'IPO и размещения',
        },
      },
      modal: {
        title: 'События',
        close: 'Закрыть',
      },
    },
    notifications: {
      title: 'Уведомления',
      description: 'Будьте в курсе важных событий',
      errors: {
        title: 'Уведомлений не найдено',
        description: 'Попробуйте изменить параметры фильтрации или загляните позже.',
      },
      banner: {
        text: 'У вас есть непрочитанные уведомления',
        readAll: 'Прочитать все',
      },
      tabs: {
        all: 'Все',
        finance: 'Финансы',
        portfolio: 'Портфель',
        market: 'Рынок',
        system: 'Система',
      },
      select: {
        title: 'Категории уведомлений',
        all: 'Все уведомления',
        unread: 'Непрочитанные',
        read: 'Прочитанные',
      },
    },
    settings: {
      title: 'Настройки',
      description: 'Управляйте аккаунтом и приложением',
      profile: {
        title: 'Профиль',
        change: 'Изменить профиль',
        errors: {
          title: 'Ошибка профиля',
        },
        edit: {
          title: 'Редактирование профиля',
          choosePhoto: 'Выбрать фото',
          name: 'Имя',
          email: 'Email',
          placeholderName: 'Введите ваше имя',
          placeholderEmail: 'Введите вашу почту',
          fileType: 'JPG, PNG или WebP, до 5MB',
          notifications: {
            title: 'Изменение профиля',
            successDescription: 'Вы успешно изменили настройки профиля.',
            errorDescription: 'Произошла ошибка при изменении настроек профиля.',
          },
          errors: {
            nameRequired: 'Введите имя',
            nameTooLong: 'Имя слишком длинное',
            emailInvalid: 'Некорректный формат email',
            fileSize: 'Максимальный размер фото — 5MB',
            fileType: 'Поддерживаются только форматы .jpg, .jpeg, .png и .webp',
          },
        },
      },
      app: {
        title: 'О приложении',
        version: 'Версия приложения',
        date: 'Дата обновления',
        documents: {
          terms: 'Условия использования',
          privacy: 'Политика конфиденциальности',
          licenses: 'Лицензии',
        },
        support: {
          title: 'Поддержка',
          help: 'Центр помощи',
          contact: 'Связаться с поддержкой',
          feedback: 'Оставить отзыв',
        },
      },
      theme: {
        title: 'Тема оформления',
        variants: {
          light: 'Светлая',
          dark: 'Тёмная',
          system: 'Как в системе',
        },
      },
      preferences: {
        title: 'Предпочтения',
        language: {
          title: 'Язык интерфейса',
          choose: {
            ru: 'Русский',
            en: 'Английский',
          },
        },
        currency: {
          title: 'Валюта',
          choose: {
            rub: 'RUB - Российский рубль',
            usd: 'USD - Доллар США',
            eur: 'EUR - Евро',
          },
        },
        timezone: {
          title: 'Часовой пояс',
          choose: {
            moscow: '(UTC+3) Москва',
            london: '(UTC+0) Лондон',
            newYork: '(UTC-5) Нью-Йорк',
          },
        },
      },
      notifications: {
        title: 'Уведомления',
        push: {
          title: 'Push-уведомления',
          description: 'Когда цена достигает заданного уровня',
        },
        email: {
          title: 'Email-уведомления',
          description: 'Когда цена достигает заданного уровня',
        },
        dividends: {
          title: 'Уведомления о дивидендах',
          description: 'Когда цена достигает заданного уровня',
        },
        prices: {
          title: 'Уведомления о ценах',
          description: 'Когда цена достигает заданного уровня',
        },
      },
      security: {
        title: 'Безопасность',
        changePassword: {
          title: 'Смена пароля',
          smallDescription: 'Последнее изменение 12.05.2026',
          fullDescription:
            'Для обеспечения безопасности вашего аккаунта используйте надёжный пароль',
          strength: {
            lowest: 'Низкая',
            low: 'Слабая',
            medium: 'Средняя',
            high: 'Хорошая',
          },
          form: {
            save: 'Сохранить изменения',
            strength: 'Сложность пароля',
            currentPassword: {
              title: 'Текущий пароль',
              placeholder: 'Введите текущий пароль',
              errorRequired: 'Повторите текущий пароль',
            },
            newPassword: {
              title: 'Новый пароль',
              placeholder: 'Введите новый пароль',
            },
            renewPassword: {
              title: 'Подтверждение нового пароля',
              placeholder: 'Подтвердите новый пароль',
              errorRequired: 'Повторите новый пароль',
              errorMismatch: 'Пароли не совпадают',
            },
          },
          requirements: {
            title: 'Пароль должен содержать',
            content: [
              'Минимум 8 символов',
              'Цифры (0–9)',
              'Заглавные буквы (A–Z)',
              'Строчные буквы (a–z)',
              'Специальные символы (!@#$%)',
            ],
            errors: [
              'Минимум 8 символов',
              'Нужна хотя бы одна цифра',
              'Нужна хотя бы одна заглавная буква',
              'Нужна хотя бы одна строчная буква',
              'Нужен спецсимвол',
            ],
          },
          notifications: {
            success: 'Вы успешно изменили свой пароль',
            error: 'При смене пароля произошла ошибка',
          },
        },
        twoFactorAuth: {
          title: 'Двухфакторная аутентификация',
          smallDescription: {
            off: 'Выключена',
            on: 'Включена',
          },
          fullDescription:
            'Двухфакторная аутентификация добавляет дополнительный уровень защиты вашему аккаунту',
          status: {
            off: {
              title: 'Отключена',
              smallDescription: 'Рекомендуется включить защиту',
              toggle: 'Включить',
            },
            on: {
              title: 'Включена',
              smallDescription: '2FA активна с 12.05.2026',
              toggle: 'Отключить',
            },
          },
          notifications: {
            success: 'Приложение успешно привязано',
            error: 'Неверный код подтверждения',
          },
          methods: {
            title: 'Способ 2FA',
            app: {
              title: 'Приложение аутентификатор',
              recommend: 'Рекомендуется',
              smallDescription: 'Получайте коды в приложении (Google Authenticator, Authy и др.)',
              fullDescription:
                'Используйте приложение-аутентификатор для получения 6-значных кодов при входе в аккаунт.',
              howItWorks: {
                title: 'Как это работает',
                steps: [
                  'Установите приложение (Google Authenticator, Authy и др.)',
                  'Отсканируйте QR-код ниже или введите секретный ключ вручную',
                  'Введите 6-значный код из приложения для подтверждения',
                ],
              },
              form: {
                secretKey: {
                  title: 'Секретный ключ',
                },
                appCode: {
                  title: 'Код из приложения',
                  placeholder: 'Введите 6-значный код',
                },
              },
              errors: {
                codeLength: 'Код должен состоять из 6 цифр',
                codeDigits: 'Код должен содержать только цифры',
              },
            },
            smsCode: {
              title: 'SMS-коды',
              smallDescription: 'Получайте коды на ваш номер телефона',
              fullDescription:
                'Получайте коды для входа на ваш номер телефона в виде SMS-сообщений.',
              howItWorks: {
                title: 'Как это работает',
                steps: [
                  'При входе в аккаунт вы получите SMS с кодом',
                  'Введите 6-значный код из сообщения для подтверждения',
                ],
              },
              notifications: {
                sent: 'Код подтверждения отправлен на указанный номер',
                success: 'SMS-аутентификация успешно настроена',
                error: 'Введен неверный код из SMS',
              },
              errors: {
                phoneTooShort: 'Введите корректный номер телефона',
                phoneInvalid: 'Неверный формат номера телефона',
                codeLength: 'Код должен состоять из 6 цифр',
                codeDigits: 'Код должен содержать только цифры',
              },
              form: {
                phoneNumber: {
                  title: 'Номер телефона',
                },
                getCode: 'Получить код',
              },
            },
          },
          reserveCodes: {
            title: 'Резервные коды',
            smallDescription:
              'Используйте резервные коды для входа, если у вас нет доступа к приложению или телефону',
            fullDescription:
              'Используйте резервные коды для входа, если у вас нет доступа к приложению или телефону. Каждый код можно использовать только один раз.',
            watch: 'Показать резервные коды',
            danger: 'Сохраните эти коды в надежном месте и не делитесь ими с другими.',
            copy: 'Скопировать коды',
            copied: 'Скопировано',
            notifications: {
              success: 'Коды скопированы в буфер обмена',
              error: 'Не удалось скопировать резервные коды',
            },
          },
        },
        changePin: {
          title: 'Изменить PIN-код',
          smallDescription: 'Последнее изменение 01.06.2026',
          fullDescription: 'PIN-код используется для быстрого доступа к приложению',
          form: {
            currentPin: {
              title: 'Текущий PIN-код',
            },
            newPin: {
              title: 'Новый PIN-код',
            },
            renewPin: {
              title: 'Подтвердите новый PIN-код',
            },
          },
          requirements: {
            title: 'PIN-код должен содержать:',
            content: ['4–6 цифр', 'Не состоит из простых комбинаций'],
          },
          notifications: {
            success: 'Вы успешно изменили Ваш PIN-код',
            error: 'Произошла ошибка при изменении PIN-кода',
          },
          errors: {
            currentRequired: 'Введите текущий PIN-код',
            digitsOnly: 'PIN-код должен состоять только из цифр',
            minSymbols: 'Минимум 4 символа',
            maxSymbols: 'Максимум 6 символов',
            tooSimple: 'PIN-код слишком простой',
            confirmRequired: 'Повторите новый PIN-код',
            mismatch: 'PIN-коды не совпадают',
          },
        },
        activeSessions: {
          title: 'Активные сессии',
          smallDescription: '3 устройства',
          fullDescription: 'Управляйте устройствами, на которых выполнен вход в ваш аккаунт',
          currentSession: 'Текущая сессия',
          otherSession: 'Другие активные сессии',
          terminate: 'Завершить',
          noData: 'Нет данных о текущей сессии',
          noOtherSessions: 'Нет других активных сессий',
          notifications: {
            success: 'Сессия на устройстве успешно завершена',
            error: 'Не удалось завершить сессию на этом устройстве',
          },
          now: 'Сейчас',
        },
        logoutAll: {
          title: 'Выйти из всех устройств',
          smallDescription: 'Будет выполнен выход на всех устройствах',
          fullDescription:
            'Вы останетесь в системе только на текущем устройстве. Для входа на других устройствах потребуется заново ввести пароль.',
          notifications: {
            success: 'Вы успешно вышли из всех устройств',
            error: 'Не удалось завершить другие сессии',
          },
        },
      },
    },
    shared: {
      units: 'шт.',
      unknownError: 'Произошла непредвиденная ошибка',
      form: {
        success: 'Успешно',
        save: 'Сохранить',
        cancel: 'Отмена',
        saving: 'Сохранение...',
        back: 'Назад',
        continue: 'Продолжить',
        close: 'Закрыть',
        confirm: 'Подтвердить',
      },
      errorState: {
        title: 'Ошибка загрузки данных',
        description: 'Не удалось загрузить данные. Попробуйте еще раз.',
        retryText: 'Попробовать снова',
      },
      today: 'за сегодня',
      all: 'Всё',
    },
  },
  en: {
    sidebar: {
      logo: 'My Portfolio',
      dashboard: 'Dashboard',
      portfolio: 'Portfolio',
      markets: 'Markets',
      analytics: 'Analytics',
      operations: 'Operations',
      calendar: 'Calendar',
      notifications: 'Notifications',
      profile: 'Profile',
      more: 'More',
      guest: 'Guest',
    },
    dashboard: {
      title: 'Dashboard',
      description: 'Overview of your portfolio and assets',
      investmentAccount: 'Investment Account',
      regularAccount: 'Regular Account',
      today: 'today',
      portfolioValue: 'Portfolio Value',
      assetAllocation: 'Asset Allocation',
      total: 'total',
      errors: {
        title: 'No accounts found',
        description: 'You do not have any active investment or personal accounts yet.',
      },
      assets: {
        stocks: 'Stocks',
        etf: 'ETF',
        bonds: 'Bonds',
        currency: 'Currency',
      },
      periods: {
        title: 'Chart Period',
        day: '1D',
        week: '1W',
        month: '1M',
        year: '1Y',
      },
      tooltip: {
        cost: 'Portfolio value',
        change: 'Change over the period',
      },
      recentOperations: {
        title: 'Recent Operations',
        viewAll: 'All Operations',
      },
      dailyChange: {
        title: 'Daily Change',
        profit: 'Profit',
        dailyIncome: 'Daily Income',
        dailyLoss: 'Daily Loss',
        dividends: 'Dividends',
      },
    },
    portfolio: {
      title: 'Portfolio',
      description: 'Your assets',
      investmentAccount: 'Investment Account',
      today: 'today',
      addAsset: 'Add asset',
      searchPlaceholder: 'Search instrument or ticker',
      emptyTitle: 'No assets found',
      searchEmptyDesc: 'Try changing your search query',
      categoryEmptyDesc: 'There are no available assets in this portfolio category yet',
      withdrawModal: {
        title: 'Withdraw Funds',
        description: 'Withdraw money from your main account to a convenient method',
        labels: {
          accountFrom: 'From account',
          methodTo: 'To method',
          amount: 'Withdrawal amount',
        },
        tabs: {
          card: 'Bank card',
          sbp: 'SBP (СБП)',
          accountNumber: 'By account number',
        },
        placeholders: {
          cardNumber: '0000 0000 0000 0000',
          expiry: 'MM/YY',
          cvc: 'CVC',
          phone: '+7 (999) 000-00-00',
        },
        checkboxes: {
          saveCard: 'Save card for future withdrawals',
        },
        tabDescriptions: {
          accountNumber: 'Bank transfer to account details (1-3 business days).',
        },
        buttons: {
          cancel: 'Cancel',
          submit: 'Withdraw',
          all: 'All',
        },
        info: {
          commission: 'Fee',
          willGet: 'You will receive',
          timing: 'Funds usually arrive within 5–30 minutes.',
        },
        securityNote:
          'All transactions are protected and encrypted according to security standards.',
        validation: {
          checkFields: 'Please check that all fields are filled out correctly',
          amountMinCommission: 'Withdrawal amount must be greater than the fee',
          invalidCode: 'Invalid code',
        },
        notifications: {
          successTitle: 'Withdrawal request created',
          successDesc: 'Successfully submitted withdrawal request for {amount}',
          errorTitle: 'Withdrawal error',
          errorDesc: 'Failed to process withdrawal. Please try again later.',
        },
        errors: {
          minAmount: 'Amount must be greater than 0',
          cardNumberInvalid: 'Enter a valid 16-digit card number',
          expiryInvalid: 'Specify expiry date in MM/YY format',
          cvcInvalid: 'CVC must consist of 3 digits',
          phoneRequired: 'Enter a phone number',
          phoneInvalid: 'Enter a valid phone number',
          bankRequired: 'Select a bank',
        },
        verification: {
          selectMethodTitle: 'Operation Verification',
          selectMethodDesc: 'An additional security check is required to confirm your withdrawal.',
          pinTitle: 'PIN Code',
          pinDesc: 'Use app PIN code',
          twoFactorTitle: 'Two-Factor Auth',
          twoFactorDesc: 'Code from authenticator app',
          enterPinTitle: 'Confirm via PIN Code',
          enter2faTitle: 'Confirm via 2FA',
          enterPinDesc: 'Enter your 6-digit PIN code to confirm',
          enter2faDesc: 'Enter 6-digit code from your authenticator app',
          attemptsLeft: 'Attempts remaining:',
          lastAttempt: 'This is your last attempt',
        },
        rejected: {
          title: 'Operation Rejected',
          descHeader: 'You entered an incorrect code 3 times.',
          descSub: 'The transaction was rejected for security reasons.',
        },
      },
      topUpModal: {
        title: 'Top Up Account',
        description: 'Top up your account using a convenient method',
        labels: {
          account: 'To Account',
          method: 'Payment Method',
          amount: 'Top Up Amount',
        },
        tabs: {
          card: 'Bank Card',
          sbp: 'SBP (СБП)',
          accountNumber: 'Account Number',
        },
        placeholders: {
          cardNumber: '•••• •••• •••• ••••',
          expiry: 'MM/YY',
          cvc: 'CVC',
        },
        tabDescriptions: {
          sbp: 'After clicking "Top Up", you will be redirected to your banking app to complete the payment via SBP.',
          accountNumber: 'Transfer funds using the account details provided in your banking app.',
        },
        checkboxes: {
          saveCard: 'Save card for future transactions',
        },
        securityNote:
          'All transactions are protected and encrypted according to security standards.',
        buttons: {
          cancel: 'Cancel',
          submit: 'Top Up',
        },
        notifications: {
          successTitle: 'Success',
          successDesc: 'Account successfully topped up by {amount}',
          errorTitle: 'Error',
          errorDesc: 'Failed to top up account',
        },
        validation: {
          checkFields: 'Please check the correctness of the entered data',
        },
        errors: {
          accountRequired: 'Select an account',
          minAmount: 'Amount must be greater than 0',
          cardNumberInvalid: 'Enter full card number',
          expiryInvalid: 'Format must be MM/YY',
          cvcInvalid: 'CVC must be 3 digits',
        },
      },
      tabs: {
        title: 'Asset Classes',
        all: 'All',
        favorites: 'Favorites',
        stocks: 'Stocks',
        etf: 'ETF',
        bonds: 'Bonds',
        currency: 'Currency',
      },
      table: {
        asset: 'Asset',
        quantity: 'Quantity',
        averagePrice: 'Average price',
        currentPrice: 'Current price',
        value: 'Value',
        change: 'Change',
      },
      transferModal: {
        title: 'Transfer',
        subtitle: 'Transfer between your accounts',
        from: 'From',
        to: 'To',
        amount: 'Transfer amount',
        available: 'Available for transfer:',
        infoText: 'Transfer between accounts takes a few seconds and is free of charge.',
        action: 'Transfer',
        validation: {
          minAmount: 'Transfer amount must be greater than zero',
          insufficientFunds: 'Insufficient funds in the source account',
          sameAccount: 'Select different accounts for the transfer',
        },
      },
    },
    markets: {
      title: 'Markets',
      description: 'Market overview and quotes',
      searchPlaceholder: 'Search instrument or ticker',
      emptyTitle: 'No assets found',
      searchEmptyDesc: 'Try changing your search query',
      categoryEmptyDesc: 'There are no available assets in this market category yet',
      emptyFavoritesDesc: 'Add the tools you are interested in to your favorites for quick access',
      tabs: {
        title: 'Market Classes',
        all: 'All',
        favorites: 'Favorites',
        stocks: 'Stocks',
        etf: 'ETF',
        bonds: 'Bonds',
        currency: 'Currency',
      },
      table: {
        instrument: 'Instrument',
        price: 'Price',
        change: 'Change',
        chart: 'Chart',
      },
    },
    analytics: {
      title: 'Analytics',
      description: 'Key insights and market signals',

      marketSentiment: {
        title: 'Market Sentiment',
        sentiments: {
          description: {
            low: 'The Fear and Greed Index shows low market optimism',
            medium: 'The Fear and Greed Index shows moderate market optimism',
            high: 'The Fear and Greed Index shows strong market optimism',
            extreme: 'The Fear and Greed Index shows extreme market optimism',
          },
          total: {
            low: 'Weak',
            medium: 'Neutral',
            high: 'Positive',
            extreme: 'Excellent',
          },
        },
      },
      topGainers: 'Top Gainers',
      companyReports: 'Company Reports',
      mainNews: 'Main News',
      marketIndicators: 'Market Indicators',
    },
    operations: {
      title: 'Operations',
      description: 'History of all your operations',
      searchPlaceholder: 'Search operations',
      filtersButton: 'Filters',
      cards: {
        all: 'All Operations',
        buys: 'Purchases',
        sells: 'Sales',
        commissions: 'Commissions',
        selectedPeriod: 'for the selected period',
        totalAmount: 'totaling',
        paid: 'paid',
      },
      table: {
        id: 'Operation ID',
        account: 'Account',
        time: 'Time',
        name: 'Name',
        quantity: 'Quantity',
        price: 'Price',
        total: 'Total',
        accounts: {
          investment: 'Investment',
          regular: 'Regular',
        },
        types: {
          deposit: 'Deposit of funds',
          withdraw: 'Withdrawal of funds',
          transfer: 'Transfer to another account',
        },
      },
      filters: {
        title: 'Filters',
        period: {
          title: 'Period',
          today: 'Today',
          yesterday: 'Yesterday',
          week: 'Week',
          month: 'Month',
          quarter: 'Quarter',
          year: 'Year',
          custom: 'Custom Period',
        },
        type: {
          title: 'Operation Type',
          buy: 'Purchase',
          sell: 'Sale',
          dividends: 'Dividends',
          deposit: 'Deposit',
          withdraw: 'Withdrawal',
          transfer: 'Transfer',
        },
        instruments: {
          title: 'Instruments',
          stocks: 'Stocks',
          funds: 'Funds',
          bonds: 'Bonds',
          currency: 'Currency',
        },
        amount: {
          title: 'Operation Amount',
          from: 'from',
          to: 'to',
        },
        actions: {
          reset: 'Reset',
          apply: 'Apply',
        },
        errors: {
          amountOrder: 'The minimum amount cannot be greater than the maximum amount',
          dateOrder: 'The start date cannot be later than the end date',
        },
      },
    },
    assetDetails: {
      back: 'Back',
      actions: {
        buy: 'Buy',
        sell: 'Sell',
        buyAction: 'Buy',
        sellAction: 'Sell',
        removeFromFavorites: 'Remove from favorites',
        addToFavorites: 'Add to favorites',
      },
      chartTitle: 'Price',
      inPortfolio: {
        title: 'In Portfolio',
        averagePrice: 'Average Price',
        currentPrice: 'Current Price',
        positionValue: 'Position Value',
        change: 'Change',
        assetNotFoundInPortfolio: {
          title: 'Asset not found in portfolio',
          description: 'You have not purchased this asset yet.',
        },
      },
      about: {
        title: 'About Company',
      },
      indicators: {
        title: 'Key Indicators',
        marketCap: 'Market Cap',
        pe: 'P/E',
        dividendYield: 'Dividend Yield',
        eps: 'EPS',
      },
      tradeModal: {
        titleBuy: 'Buy Asset',
        titleSell: 'Sell Asset',
        operationType: 'Transaction Type',
        quantity: 'Quantity',
        inPortfolioCount: 'In portfolio:',
        commission: 'Commission ≈',
        orderCost: 'Order value',
        total: 'Total',
        availableFunds: 'Available balance',
        availableInPortfolio: 'Available in portfolio',
        validation: {
          minQuantity: 'Please enter a quantity greater than 0',
          insufficientFunds: 'Insufficient funds on your investment account',
          insufficientAssets: 'Insufficient assets to sell',
        },
        notifications: {
          successBuyTitle: '{name} successfully purchased',
          successSellTitle: '{name} successfully sold',
          successDescription: 'Transaction amount:',
          errorTitle: 'Transaction failed',
          errorDescription: 'Insufficient funds or server is currently unavailable',
        },
      },
    },
    calendar: {
      title: 'Calendar',
      description: 'Events affecting your portfolio',
      viewModes: {
        month: 'Month',
        week: 'Week',
      },
      typeNames: {
        coupons: 'Payout',
        dividends: 'Dividends',
        reports: 'Report',
        meetings: 'Board',
        ipo: 'IPO',
      },
      weekDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      noEvents: {
        title: 'No events',
        description: 'Nothing scheduled for today',
      },
      categories: {
        title: 'EVENT CATEGORIES',
        items: {
          dividends: 'Dividends',
          coupons: 'Coupons',
          reports: 'Company Reports',
          meetings: 'Meetings',
          ipo: 'IPO & Listings',
        },
      },
      modal: {
        title: 'Events on',
        close: 'Close',
      },
    },
    notifications: {
      title: 'Notifications',
      description: 'Stay updated on important events',
      banner: {
        text: 'You have unread notifications',
        readAll: 'Read all',
      },
      errors: {
        title: 'No notifications found',
        description: 'Try changing your filter settings or check back later.',
      },
      tabs: {
        all: 'All',
        finance: 'Finance',
        portfolio: 'Portfolio',
        market: 'Market',
        system: 'System',
      },
      select: {
        title: 'Notifications categories',
        all: 'All notifications',
        unread: 'Unread',
        read: 'Read',
      },
    },
    settings: {
      title: 'Settings',
      description: 'Manage your account and application preferences',
      profile: {
        title: 'Profile',
        change: 'Edit Profile',
        errors: {
          title: 'Profile error',
        },
        edit: {
          title: 'Edit Profile',
          choosePhoto: 'Choose Photo',
          name: 'Name',
          email: 'Email',
          placeholderName: 'Enter your name',
          placeholderEmail: 'Enter your email',
          fileType: 'JPG, PNG or WebP, to 5MB',
          notifications: {
            title: 'Edit Profile',
            successDescription: 'You have successfully edited your profile settings.',
            errorDescription: 'An error occurred while changing your profile settings.',
          },
          errors: {
            nameRequired: 'Name is required',
            nameTooLong: 'Name is too long',
            emailInvalid: 'Invalid email format',
            fileSize: 'Maximum photo size is 5MB',
            fileType: 'Only .jpg, .jpeg, .png and .webp formats are supported',
          },
        },
      },
      app: {
        title: 'About App',
        version: 'Application Version',
        date: 'Update Date',
        documents: {
          terms: 'Terms of Use',
          privacy: 'Privacy Policy',
          licenses: 'Licenses',
        },
        support: {
          title: 'Support',
          help: 'Help Center',
          contact: 'Contact Support',
          feedback: 'Leave Feedback',
        },
      },
      theme: {
        title: 'Theme',
        variants: {
          light: 'Light',
          dark: 'Dark',
          system: 'System Default',
        },
      },
      preferences: {
        title: 'Preferences',
        language: {
          title: 'Interface Language',
          choose: {
            ru: 'Russian',
            en: 'English',
          },
        },
        currency: {
          title: 'Currency',
          choose: {
            rub: 'RUB - Russian Ruble',
            usd: 'USD - US Dollar',
            eur: 'EUR - Euro',
          },
        },
        timezone: {
          title: 'Timezone',
          choose: {
            moscow: '(UTC+3) Moscow',
            london: '(UTC+0) London',
            newYork: '(UTC-5) New York',
          },
        },
        dateFormat: {
          title: 'Date Format',
          choose: {
            dayFirst: 'DD.MM.YYYY',
            monthFirst: 'MM/DD/YYYY',
            yearFirst: 'YYYY-MM-DD',
          },
        },
      },
      notifications: {
        title: 'Notifications',
        push: {
          title: 'Push Notifications',
          description: 'When the price reaches a specified level',
        },
        email: {
          title: 'Email Notifications',
          description: 'When the price reaches a specified level',
        },
        dividends: {
          title: 'Dividend Notifications',
          description: 'When the price reaches a specified level',
        },
        prices: {
          title: 'Price Notifications',
          description: 'When the price reaches a specified level',
        },
      },
      security: {
        title: 'Security',
        changePassword: {
          title: 'Change Password',
          smallDescription: 'Last changed on 12.05.2026',
          fullDescription: 'To ensure the security of your account, use a strong password',
          form: {
            saving: 'Saving...',
            strength: 'Password strength',
            currentPassword: {
              title: 'Current Password',
              placeholder: 'Enter current password',
              errorRequired: 'Repeat current password',
            },
            newPassword: {
              title: 'New Password',
              placeholder: 'Enter new password',
            },
            renewPassword: {
              title: 'Confirm New Password',
              placeholder: 'Confirm new password',
              errorRequired: 'Repeat new password',
              errorMismatch: 'Passwords do not match',
            },
          },
          requirements: {
            title: 'Password must contain',
            content: [
              'At least 8 characters',
              'Digits (0–9)',
              'Uppercase letters (A–Z)',
              'Lowercase letters (a–z)',
              'Special characters (!@#$%)',
            ],
            errors: [
              'Need at least 8 characters',
              'Required at least one number',
              'Required at least one capital letter',
              'Required at least one lowercase letter',
              'Need at least one special symbol',
            ],
          },
          strength: {
            lowest: 'Lowest',
            low: 'Low',
            medium: 'Medium',
            high: 'High',
          },
          notifications: {
            success: 'You have successfully changed your password',
            error: 'An error occurred while changing the password',
          },
        },
        twoFactorAuth: {
          title: 'Two-Factor Authentication',
          smallDescription: {
            off: 'Disabled',
            on: 'Enabled',
          },
          fullDescription:
            'Two-factor authentication adds an extra layer of protection to your account',
          status: {
            off: {
              title: 'Disabled',
              smallDescription: 'It is recommended to enable protection',
              toggle: 'Enable',
            },
            on: {
              title: 'Enabled',
              smallDescription: '2FA has been active since 12.05.2026',
              toggle: 'Disable',
            },
          },
          notifications: {
            success: 'The app has been successfully linked',
            error: 'Invalid verification code',
          },
          methods: {
            title: '2FA Method',
            app: {
              title: 'Authenticator App',
              recommend: 'Recommended',
              smallDescription: 'Get codes in the app (Google Authenticator, Authy, etc.)',
              fullDescription:
                'Use an authenticator app to get 6-digit codes when logging into your account.',
              howItWorks: {
                title: 'How it works',
                steps: [
                  'Install the app (Google Authenticator, Authy, etc.)',
                  'Scan the QR code below or enter the secret key manually',
                  'Enter the 6-digit code from the app to confirm',
                ],
              },
              form: {
                secretKey: {
                  title: 'Secret Key',
                },
                appCode: {
                  title: 'App Code',
                  placeholder: 'Enter 6-digit code',
                },
              },
              errors: {
                codeLength: 'The code must be 6 digits',
                codeDigits: 'The code must contain digits only',
              },
            },
            smsCode: {
              title: 'SMS Codes',
              smallDescription: 'Get codes sent to your phone number',
              fullDescription: 'Receive login codes on your phone number via SMS messages.',
              howItWorks: {
                title: 'How it works',
                steps: [
                  'You will receive an SMS with a code when logging into your account',
                  'Enter the 6-digit code from the message to confirm',
                ],
              },
              notifications: {
                sent: 'Confirmation code has been sent to the specified number',
                success: 'SMS authentication configured successfully',
                error: 'Invalid code entered from SMS',
              },
              errors: {
                phoneTooShort: 'Please enter a valid phone number',
                phoneInvalid: 'Invalid phone number format',
                codeLength: 'The code must be 6 digits',
                codeDigits: 'The code must contain digits only',
              },
              form: {
                phoneNumber: {
                  title: 'Phone Number',
                },
                getCode: 'Get Code',
              },
            },
          },
          reserveCodes: {
            title: 'Backup Codes',
            smallDescription:
              'Use backup codes to log in if you don’t have access to the app or phone',
            fullDescription:
              'Use backup codes to log in if you don’t have access to the app or phone. Each code can only be used once.',
            watch: 'Show Backup Codes',
            danger: 'Keep these codes in a safe place and do not share them with others.',
            copy: 'Copy Codes',
            copied: 'Copied',
            notifications: {
              success: 'The backup codes have been copied to the clipboard',
              error: 'Unable to copy the backup codes',
            },
          },
        },
        changePin: {
          title: 'Change PIN Code',
          smallDescription: 'Last changed on 01.06.2026',
          fullDescription: 'The PIN code is used for quick access to the application',
          form: {
            currentPin: {
              title: 'Current PIN Code',
            },
            newPin: {
              title: 'New PIN Code',
            },
            renewPin: {
              title: 'Confirm New PIN Code',
            },
          },
          requirements: {
            title: 'PIN code must contain:',
            content: ['4–6 digits', 'Must not consist of simple combinations'],
          },
          notifications: {
            success: 'You have successfully changed your PIN',
            error: 'An error occurred while changing the PIN',
          },
          errors: {
            currentRequired: 'Please enter current PIN code',
            digitsOnly: 'PIN code must contain digits only',
            minSymbols: 'Minimum 4 characters',
            maxSymbols: 'Maximum 6 characters',
            tooSimple: 'PIN code is too simple',
            confirmRequired: 'Confirm your new PIN code',
            mismatch: 'PIN codes do not match',
          },
        },
        activeSessions: {
          title: 'Active Sessions',
          smallDescription: '3 devices',
          fullDescription: 'Manage the devices where you are currently logged into your account',
          currentSession: 'Current Session',
          otherSession: 'Other Active Sessions',
          terminate: 'Terminate',
          noData: 'No data for the current session',
          noOtherSessions: 'There are no other active sessions',
          notifications: {
            success: 'The session on the device has ended successfully',
            error: 'Unable to log out on this device',
          },
          now: 'Now',
        },
        logoutAll: {
          title: 'Log Out from All Devices',
          smallDescription: 'You will be logged out of all devices',
          fullDescription:
            'You will remain logged in only on this current device. To log in on other devices, you will need to re-enter your password.',
          notifications: {
            success: 'You have successfully signed out of all devices',
            error: 'Other sessions could not be completed',
          },
        },
      },
    },
    shared: {
      units: 'pcs.',
      unknownError: 'An unexpected error has occurred',
      form: {
        success: 'Success',
        save: 'Save',
        cancel: 'Cancel',
        saving: 'Saving...',
        back: 'Back',
        continue: 'Continue',
        close: 'Close',
        confirm: 'Confirm',
      },
      errorState: {
        title: 'Data loading error',
        description: 'Failed to load data. Please try again.',
        retryText: 'Try again',
      },
      today: 'for today',
      all: 'All',
    },
  },
} as const;

export type Language = keyof typeof dicts;
export type Dictionary = (typeof dicts)[Language];
