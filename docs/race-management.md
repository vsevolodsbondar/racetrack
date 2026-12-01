# Race Management API

Документация по использованию классов `RaceState`, `Race`, `Driver` и
`Lap`.

## 1. Модель управления гонками

`RaceState` управляет жизненным циклом всех гонок. В каждый момент он
хранит:

  -----------------------------------------------------------------------
  Свойство                Тип                     Назначение
  ----------------------- ----------------------- -----------------------
  `currentRace`           `Race \| null`          Текущая гонка: ожидает
                                                  запуска или уже
                                                  проводится

  `raceQueue`             `Race[]`                Очередь будущих гонок
                                                  (FIFO)

  `passedRaces`           `Race[]`                Завершённые и
                                                  отменённые гонки
  -----------------------------------------------------------------------

Очередь работает по принципу **FIFO (First In, First Out)**: первой
запускается гонка, которая раньше остальных попала в очередь.

### Жизненный цикл гонки

``` text
initiateNewRace()
       |
       v
  currentRace?  --- нет ---> currentRace = new Race
       |
      да
       |
       v
 raceQueue.push(race)
       |
       v
  NOT_STARTED
       |
       | startCurrentRace()
       v
    RUNNING
       |
       | initiateRaceEnd()
       v
   FINISHING
       |
       | все водители закончили / не начали
       v
     ENDED
       |
       v
  passedRaces.push()
       |
       v
  startNextRace()
       |
       v
 следующая гонка становится currentRace
```

Отмена гонки переводит её в `CANCELLED` и помещает в `passedRaces`.

## 2. Статусы и флаги

### Статусы гонки

  ---------------------------------------------------------------------------
  Константа                   Значение                Значение состояния
  --------------------------- ----------------------- -----------------------
  `RACE_STATUS.NOT_STARTED`   `"not started"`         Гонка создана, но ещё
                                                      не запущена

  `RACE_STATUS.RUNNING`       `"running"`             Гонка проводится, круги
                                                      учитываются

  `RACE_STATUS.FINISHING`     `"finnishing"`          Финишный режим:
                                                      водители завершают
                                                      текущий круг

  `RACE_STATUS.ENDED`         `"ended"`               Гонка завершена

  `RACE_STATUS.CANCELLED`     `"cancelled"`           Гонка отменена до
                                                      старта
  ---------------------------------------------------------------------------

Допустимые переходы:

``` text
NOT_STARTED -> RUNNING -> FINISHING -> ENDED
      |
      +-----------------> CANCELLED
```

`changeRaceStatus()` запрещает переходы, которых нет в этой схеме.

### Флаги

  Константа                   Значение
  --------------------------- -------------
  `RACE_FLAG_STATE.SAFE`      `"safe"`
  `RACE_FLAG_STATE.HAZARD`    `"hazard"`
  `RACE_FLAG_STATE.DANGER`    `"danger"`
  `RACE_FLAG_STATE.FINNISH`   `"finnish"`

Флаг меняется отдельно от статуса через `race.changeFlag(flag)`.

## 3. Создание гонок

Создание гонки выполняется через `RaceState.initiateNewRace()`:

``` js
const race = raceState.initiateNewRace()

console.log(race.raceId)
console.log(race.raceNumber)
```

Поведение метода:

-   если `currentRace === null`, новая гонка становится текущей;
-   если текущая гонка уже существует, новая гонка добавляется в конец
    `raceQueue`;
-   метод возвращает созданный объект `Race`.

Пример создания нескольких гонок:

``` js
const race1 = raceState.initiateNewRace()
const race2 = raceState.initiateNewRace()
const race3 = raceState.initiateNewRace()
```

Результат:

``` text
currentRace: race1
raceQueue:   [race2, race3]
```

`raceNumber` вычисляется по количеству гонок в `passedRaces`,
`raceQueue` и `currentRace`. `raceId` --- уникальный UUID, поэтому для
идентификации гонки в запросах следует использовать именно его.

## 4. Регистрация и удаление водителей

Водителей можно добавлять и удалять в текущей гонке или в любой гонке,
которая ожидает в очереди. Для этого используются методы `RaceState`:

``` js
const added = raceState.addDriverToRace(
    raceId,
    "12",
    "Alex"
)

const removed = raceState.removeDriverFromRace(
    raceId,
    "12"
)
```

Оба метода:

-   ищут гонку по `raceId` среди `currentRace` и `raceQueue`;
-   возвращают `false`, если гонка не найдена;
-   делегируют операцию объекту `Race`.

Ограничения `Race.addDriverToRace()`:

-   гонка должна иметь статус `NOT_STARTED`;
-   в гонке может быть не более 8 водителей;
-   `carNumber` должен быть уникальным в пределах этой гонки.

Удаление водителя также разрешено только до старта гонки.

**Важно:** методы `getRaceById()`, `addDriverToRace()` и
`removeDriverFromRace()` не ищут гонки в `passedRaces`. Завершённые и
отменённые гонки нельзя изменить через этот API.

## 5. Запуск текущей гонки

Запуск выполняется явно:

``` js
raceState.startCurrentRace()
```

Метод выбрасывает ошибку, если текущей гонки нет. Сам `Race.startRace()`
проверяет, что:

-   статус гонки --- `NOT_STARTED`;
-   зарегистрирован хотя бы один водитель.

При успешном запуске:

-   статус становится `RUNNING`;
-   `endsAt` устанавливается в `Date.now() + config.duration`.

Продолжительность сейчас берётся из `config.duration`, а не передаётся
параметром в `startCurrentRace()`.

## 6. Завершение гонки

Завершение состоит из двух этапов.

### Этап 1: начать финишный режим

``` js
raceState.initiateRaceEnd()
```

Метод разрешён только для текущей гонки со статусом `RUNNING`. Он
переводит её в `FINISHING`.

В этом режиме пересечение финишной линии обрабатывается через
`Driver.finishRace()`:

``` js
race.registerFinishLineCrossing(carNumber)
```

Водитель завершает текущий круг, после чего:

-   текущий круг добавляется в `completedLaps`;
-   `currentLap` становится `null`;
-   `finishedAt` получает timestamp.

Водитель, который не пересекал стартовую линию, также имеет
`currentLap === null` и не блокирует завершение гонки.

### Этап 2: завершить гонку и перейти к следующей

``` js
const ended = raceState.endRace()
```

`endRace()`:

1.  Проверяет, что существует текущая гонка и её статус --- `FINISHING`.
2.  Проверяет, что у всех водителей `currentLap === null`.
3.  Переводит гонку в `ENDED`.
4.  Добавляет её в `passedRaces`.
5.  Очищает `currentRace`.
6.  Вызывает `startNextRace()`.

Метод возвращает:

-   `true`, если гонка завершена;
-   `false`, если статус не `FINISHING` или хотя бы у одного водителя
    ещё есть текущий круг.

Если гонка не завершена, её можно проверить повторно после следующих
пересечений финишной линии.

## 7. Автоматический переход к следующей гонке

``` js
const nextRace = raceState.startNextRace()
```

Обычно этот метод вызывается автоматически из `endRace()` или
`endNotStartedRace()`.

Он:

1.  Проверяет, что `currentRace` уже освобождена.
2.  Извлекает первую гонку из `raceQueue` с помощью `shift()`.
3.  Назначает её текущей.
4.  Если у неё есть хотя бы один водитель, автоматически запускает её.
5.  Если очередь пуста, устанавливает `currentRace = null`.

Если следующая гонка не содержит водителей, она становится текущей, но
остаётся в `NOT_STARTED`. После регистрации водителей её нужно запустить
вручную через `startCurrentRace()`.

## 8. Отмена гонки

Для отмены используется:

``` js
const cancelled = raceState.cancelRace(raceId)
```

Поведение зависит от положения гонки:

-   если `raceId` принадлежит текущей гонке, вызывается
    `endNotStartedRace()`;
-   если гонка находится в `raceQueue`, она удаляется из очереди,
    переводится в `CANCELLED` и добавляется в `passedRaces`;
-   если гонка не найдена, возвращается `false`.

Текущую гонку можно отменить только в статусе `NOT_STARTED`. Гонку в
статусе `RUNNING` или `FINISHING` этим методом отменить нельзя.

После отмены текущей гонки автоматически вызывается `startNextRace()`.

## 9. Поиск гонки

``` js
const race = raceState.getRaceById(raceId)

if (!race) {
    // Гонка не найдена среди текущей и ожидающих
}
```

Метод ищет гонку сначала в `currentRace`, затем в `raceQueue`. Архив
`passedRaces` не проверяется.

## 10. Учёт кругов

Каждый водитель хранит:

  -----------------------------------------------------------------------
  Свойство                            Назначение
  ----------------------------------- -----------------------------------
  `completedLaps`                     Массив завершённых кругов

  `currentLap`                        Текущий круг или `null`

  `finishedAt`                        Timestamp завершения гонки или
                                      `null`

  `fastestLapMs`                      Длительность самого быстрого
                                      завершённого круга в миллисекундах
  -----------------------------------------------------------------------

Первое пересечение линии в режиме `RUNNING` создаёт первый круг, но не
завершает его:

``` js
driver.currentLap = new Lap(1, crossedAt)
```

Каждое следующее пересечение:

1.  Завершает текущий круг.
2.  Добавляет его в `completedLaps`.
3.  Создаёт следующий круг.

В режиме `FINISHING` пересечение завершает текущий круг и саму гонку для
этого водителя. Новый круг не создаётся.

Пример чтения результатов:

``` js
for (const driver of race.drivers.values()) {
    console.log({
        carNumber: driver.carNumber,
        driverName: driver.driverName,
        completedLaps: driver.completedLaps.length,
        fastestLapMs: driver.fastestLapMs,
        finishedAt: driver.finishedAt
    })
}
```

## 11. Типичный сценарий использования

``` js
// 1. Создать три гонки
const race1 = raceState.initiateNewRace()
const race2 = raceState.initiateNewRace()
const race3 = raceState.initiateNewRace()

// 2. Зарегистрировать водителей в разных гонках
raceState.addDriverToRace(race1.raceId, "1", "Alex")
raceState.addDriverToRace(race2.raceId, "2", "John")
raceState.addDriverToRace(race3.raceId, "3", "Mike")

// 3. Запустить текущую гонку
raceState.startCurrentRace()

// 4. Перевести её в финишный режим
raceState.initiateRaceEnd()

// 5. По мере пересечения финишной линии водителями
// вызывается raceState.currentRace.registerFinishLineCrossing(carNumber)

// 6. Когда все водители закончили или не начинали:
const finished = raceState.endRace()

// Если finished === true, race2 уже стала currentRace
// и автоматически запустилась, если в ней есть водители.
```

## 12. Важные ограничения и замечания

1.  **`raceId` и `raceNumber` имеют разные назначения.** Используй UUID
    (`raceId`) как идентификатор в Socket.IO-событиях и запросах.
    `raceNumber` удобен для отображения человеку.
2.  **Следующая гонка может стартовать автоматически.**
    `startNextRace()` запускает её, если в ней есть водители. Не вызывай
    затем `startCurrentRace()` повторно для уже запущенной гонки.
3.  **Пустая следующая гонка не стартует сама.** После регистрации
    водителей её нужно запустить вручную.
4.  **`endsAt` --- это timestamp в миллисекундах.** Клиент может
    использовать его для отображения оставшегося времени, но
    окончательное состояние гонки должно определяться сервером.
5.  **Отмена не равна завершению.** Отменённые гонки получают
    `CANCELLED`, а нормально завершённые --- `ENDED`.

## 13. Краткая таблица методов RaceState

  --------------------------------------------------------------------------------------------------
  Метод                                              Назначение              Результат
  -------------------------------------------------- ----------------------- -----------------------
  `initiateNewRace()`                                Создать текущую гонку   Объект `Race`
                                                     или добавить в очередь  

  `startCurrentRace()`                               Запустить текущую гонку Нет явного return;
                                                                             может выбросить ошибку

  `initiateRaceEnd()`                                Перевести текущую гонку Нет явного return;
                                                     в `FINISHING`           может выбросить ошибку

  `endRace()`                                        Завершить текущую гонку `true` / `false`
                                                     и активировать          
                                                     следующую               

  `startNextRace()`                                  Извлечь следующую гонку `Race` / `null`
                                                     из очереди              

  `cancelRace(raceId)`                               Отменить текущую или    `true` / `false`
                                                     ожидающую гонку         

  `endNotStartedRace()`                              Отменить текущую гонку  `true` / `false`
                                                     до старта               

  `getRaceById(raceId)`                              Найти текущую или       `Race` / `null`
                                                     ожидающую гонку         

  `addDriverToRace(raceId, carNumber, driverName)`   Добавить водителя       `true` / `false`

  `removeDriverFromRace(raceId, carNumber)`          Удалить водителя        `true` / `false`
  --------------------------------------------------------------------------------------------------

------------------------------------------------------------------------