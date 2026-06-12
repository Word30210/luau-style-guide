---
title: 타입 시스템
description: Luau의 선택적 타입 시스템을 적극 활용하는 규칙 (작성 중).
sidebar:
  order: 4
  label: 타입 시스템
  badge:
    text: WIP
    variant: caution
---

:::caution[작성 중]
핵심 규칙은 작성되었으나 세부 항목은 계속 보강 중이다. 이 챕터는 [1장「지도 원칙」- 타입은 문서이자 검증이다](/sections/guiding-principles/#타입은-문서이자-검증이다)의 메타 원칙을 구체적 규칙으로 풀어내는 자리다.
:::

## 왜 타입을 적극적으로 활용하는가?

자세한 동기는 [1장「지도 원칙」- 타입은 문서이자 검증이다](/sections/guiding-principles/#타입은-문서이자-검증이다)에서 이미 다뤘다. 한 문장으로 줄이면, **자료형이 맞지 않아 생기는 문제 대부분을 코드를 실행하기 전에 잡을 수 있기 때문**이다.

타입 없이 작성한 코드는 멀쩡해 보여도 실행해 봐야 문제를 안다.

```luau
-- Person 은 { name: string, age: number, job: string } 라고 가정한다
const function constructPerson(name, age, job)
    return { name = name, age = age, job = job }
end

const function increaseAge(person, amount)
    person.age += amount
end

const alice = constructPerson("Alice", 42, "Programmer")
alice.age = "forty-two"  -- 아무도 막지 않는다
increaseAge(alice, 1)    -- attempt to perform arithmetic (add) on string and number
```

`Person`의 구조를 doc-comment로만 서술하면 `name`, `age`, `job`이 끝까지 `string`, `number`, `string`이라는 보장이 없다. 다른 코드가 `Person`을 잘못 쓰고 있어도 알 길이 없다.

같은 코드를 타입과 함께 쓰면, 실행하기도 전에 코드 작성 중(타입 검사 시점)에 문제를 알아챈다. 덤으로 장황한 doc-comment 대신 명료한 타입 선언이 구조를 더 확실하게 못 박는다.

```luau
--!strict

type Person = {
    name: string,
    age: number,
    job: string,
}

const function constructPerson(name: string, age: number, job: string): Person
    return { name = name, age = age, job = job }
end

const function increaseAge(person: Person, amount: number)
    person.age += amount
end

const alice = constructPerson("Alice", 42, "Programmer")
alice.age = "forty-two"  -- Expected this to be 'number', but got 'string'
```

함수 위에 doc-comment를 손으로 적는 것보다, 작명에 조금 더 신경 쓰고 함수 시그니처와 반환 타입을 제대로 명시하는 편이 정보 밀도가 훨씬 높다. 독자는 본문이나 주석을 읽지 않고도 입력과 반환 타입만으로 그 함수가 무엇을 하는지 짐작할 수 있다. doc-comment가 나쁘다는 뜻은 아니지만, 타입으로 표현할 수 있는 것을 굳이 주석으로 중복할 필요는 없다.

## 규칙

### 0. 전제: strict 모드를 켠다

아래 규칙들은 모두 타입 검사가 켜져 있을 때 의미가 있다. 모든 파일에서 첫 줄에 `--!strict`를 선언한다.

```luau
--!strict
```

`.luaurc`를 지원하는 환경(Luau CLI, Lune 등)에서는 `languageMode`를 `"strict"`로 두어 프로젝트 전역에 적용할 수 있다. Roblox처럼 `.luaurc`를 쓰지 않는 환경에서는 스크립트마다 `--!strict` 주석으로 지정한다.

```json
// .luaurc
{
    "languageMode": "strict"
}
```

### 1. 타입 시스템을 적극적으로 활용한다

위 「왜」에서 보였듯, 표현할 수 있는 모든 곳에 타입을 명시한다. 타입은 컴파일 타임 검증인 동시에 살아있는 문서다. "굳이 안 적어도 돌아가는데"가 아니라 "안 적으면 다음 사람(미래의 나 포함)이 모른다"를 기준으로 삼는다.

### 2. 함수 시그니처와 반환 타입을 명시한다

함수의 **매개변수 타입과 반환 타입**을 명시한다. 이래야 본문을 들여다보지 않고도 이 함수가 *무엇을 받아 무엇을 돌려주는지* 한눈에 알 수 있다.

```luau
-- 좋음: 시그니처만으로 계약이 드러난다
const function findUser(id: number): User?
    -- ...
end

-- 나쁨: 무엇을 받는지, 무엇이 나오는지 본문을 읽어야 안다
const function findUser(id)
    -- ...
end
```

특히 반환 타입을 명시하면, 함수가 실수로 다른 타입을 반환하게 됐을 때 호출부가 아니라 **함수 본문에서** 에러가 잡힌다. 버그의 원인과 에러 위치가 같아져 추적이 쉬워진다.

### 3. 구조체 테이블은 생성할 때 타입을 박는다

모든 필드가 준비된 구조체 테이블을 만들 때는, **생성하는 그 자리에서 타입을 명시**한다(`const config: Config = { ... }`). 타입 주석을 붙이면 테이블이 *sealed* 상태가 되어, 잘못된 타입의 값이나 선언되지 않은 필드(=오타)를 이후에 끼워 넣을 수 없다.

```luau
--!strict

type Config = {
    width: number,
    height: number,
    title: string,
}

const config: Config = {
    width = 100,
    height = 50,
    title = "Window",
}

config.height = "50"     -- Expected this to be 'number', but got 'string'
config.titel = "Window"  -- Cannot add property 'titel' to table 'Config'
```

타입 주석을 빼면 `{}`는 *unsealed* 테이블이 되어, 잘못된 필드도 군말 없이 받아들인다. 보호막이 사라지는 셈이다.

```luau
const config = {}     -- 타입을 안 박으면 unsealed
config.widht = 100    -- 오타(widht)도 그냥 새 필드로 받아들여진다 — 아무도 안 막는다
```

:::caution[안티패턴: 빈 테이블을 만들고 점진적으로 채우기]
빈 테이블을 먼저 만들고 필드를 하나씩 붙여 나가는 방식은 피한다. 이렇게 하려면 `{}`가 타입 검사를 통과해야 하는데, 그러려면 **모든 필드를 옵셔널(`?`)로 풀어야** 한다(필수 필드가 빠진 채 `const config: Config = {}`를 하면 "missing field" 에러가 난다).

그 순간 구조체를 쓰는 모든 곳에서 각 필드가 `T?`가 되어 매번 nil 검사를 강요받고, "이 필드는 반드시 있다"는 보장 자체가 사라진다.

```luau
-- bad: 점진적으로 채우기 위해 모든 필드를 옵셔널로 풀었다
type Config = {
    width: number?,
    height: number?,
    title: string?,
}

const config: Config = {}
config.width = 100
config.height = 50
config.title = "Window"
-- 이제 config.width 는 number 가 아니라 number? 다 — 쓸 때마다 nil 체크 필요
```
:::

### 4. 알 수 없는 타입은 `any`가 아니라 `unknown`을 쓴다

컴파일 타임에 타입을 확정할 수 없을 때는 `any` 대신 `unknown`을 쓴다. `any`는 모든 검사를 무력화해 타입 시스템에 구멍을 내지만, `unknown`은 사용하기 전에 타입을 좁히도록 강제한다. 둘을 혼동해서는 안 된다.

### 5. 제네릭으로 입력·출력 타입 관계를 보존한다

여러 타입에 두루 쓰이는 함수라도 입력과 반환을 `any`/`unknown`으로 뭉개면, 반환값에서 **입력이 무슨 타입이었는지**가 사라진다. 호출하는 쪽은 매번 타입을 단언하거나 좁혀야 한다. 제네릭을 쓰면 입력 타입이 그대로 반환 타입으로 흘러 이 관계가 보존된다.

```luau
--!strict

-- bad: 값을 unknown 으로 받아 넘기면 반환에서 입력 타입이 사라진다
const function tap(value: unknown): unknown
    print(value)
    return value
end

const numbers = { 1, 2, 3 }
const head = tap(numbers[1])  -- head 는 unknown — number 였다는 정보가 날아갔다
const doubled: number = head  -- Expected this to be 'number', but got 'unknown'
```

```luau
--!strict

-- good: 제네릭 T 가 입력에서 반환으로 그대로 흐른다
const function tap<T>(value: T): T
    print(value)
    return value
end

const numbers = { 1, 2, 3 }
const head = tap(numbers[1])  -- head 는 number — 입력 타입이 그대로 따라온다
const doubled: number = head  -- ok
```

이는 [규칙 4](#4-알-수-없는-타입은-any가-아니라-unknown을-쓴다)의 연장이다. 정말로 알 수 없는 타입이라면 `unknown`으로 막되, **입력과 반환 사이에 관계가 있는** 타입이라면 그 관계를 `any`/`unknown`으로 끊지 말고 제네릭으로 살린다.

<!-- TODO: export type, 타입 단언(::), 타입 정제(refinement), --!nonstrict/--!nocheck 사용 기준 등 추가 -->