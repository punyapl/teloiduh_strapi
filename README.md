# 🚀 Getting started with Strapi

Strapi comes with a full featured [Command Line Interface](https://docs.strapi.io/dev-docs/cli) (CLI) which lets you scaffold and manage your project in seconds.

## Карточки врачей (специалистов)

Публичная страница врача на сайте читает опубликованных специалистов из Strapi. Сотрудник клиники создаёт и редактирует карточки самостоятельно в админке.

### Где создать или открыть врача

1. Войдите в админку Strapi.
2. Откройте **Content Manager → Specialists**.
3. Нажмите **Create new entry** (создать запись), чтобы добавить нового врача, или откройте существующую карточку.
4. Заполните поля и нажмите **Save**. Черновик можно сохранить не полностью заполненным.
5. Когда все обязательные сведения заполнены, нажмите **Publish**.

Если обязательные поля не заполнены или нет ни одной записи об аккредитации/сертификате, опубликовать карточку нельзя: Strapi покажет ошибку с перечнем незаполненных сведений. Черновик при этом сохраняется.

### Обязательные поля

| Поле | Что указать |
|---|---|
| `fullName` | Фамилия, имя, отчество врача |
| `position` | Занимаемая должность, например «Врач-кардиолог» |
| `education` | Сведения об образовании (рич-текст), все пять показателей из шаблона ниже |
| `accreditations` | Аккредитация и/или сертификат — минимум одна запись |
| `workSchedule` | График работы врача |
| `receptionHours` | Часы приёма |

Поле `slug` (адрес страницы) формируется автоматически из ФИО. При необходимости его можно исправить, но после публикации лучше не менять адрес без согласования.

### Как заполнять `education`

В редакторе `education` должны быть все пять показателей:

```text
Уровень образования: высшее
Организация, выдавшая документ: ...
Год выдачи: ...
Специальность: ...
Квалификация: ...
```

Дополнительный текст и описание можно добавить в это же поле. Сканы дипломов не заменяют сведения об образовании: они загружаются отдельно в необязательное поле `documents`.

### Аккредитация или сертификат (`accreditations`)

В блоке `accreditations` нажмите **Add an entry** и заполните:

- `type` — `accreditation` (аккредитация) или `certificate` (сертификат);
- `specialty` — специальность, а для лица с иным образованием — должность, соответствующая занимаемой должности;
- `validUntil` — срок действия (дата).

Добавьте столько записей, сколько нужно. Хотя бы одна запись обязательна.

### Необязательные поля

- `photo` — фото врача (изображение);
- `specialties` — специальности;
- `about` — дополнительный блок «О враче» (rich text, markdown). Необязательное поле; на сайте выводится выше блока «Образование»;
- `documents` — сканы дипломов, сертификатов и других документов (изображения или PDF). Технически стандартное медиа-поле Strapi принимает категории `images` и `files`, поэтому загружайте сюда только изображения и PDF; при публикации карточки наличие других типов файлов в `documents` блокируется. Раздел «Документы» на сайте показывается только при наличии файлов. Поле не влияет на публикацию и не заменяет обязательные сведения;
- `misId` — на промежуточном этапе не заполняйте: поле понадобится после подключения интеграции с МИС.

### Публикация и предпросмотр

На публичном сайте видны только опубликованные карточки. Черновик и изменения, сохранённые без публикации, посетитель не увидит. После правки уже опубликованной карточки нажмите **Publish** ещё раз и обновите страницу на сайте.

### Какие данные нельзя публиковать без согласия

Обязательные сведения о враче (ФИО, должность, образование, аккредитация/сертификат, график и часы приёма) публикуются в силу закона. Необязательные данные — фото, сканы документов, произвольная биография и другие сведения — публикуйте только при наличии согласия работника на распространение персональных данных (ст. 10.1 152-ФЗ), а для изображения — с учётом ст. 152.1 ГК РФ. Подтверждение согласий обеспечивает клиника.

Не публикуйте лишнее: серию и номер документа, СНИЛС, дату рождения, адрес, личный телефон и т. п. Если на скане документа есть такие данные, закройте или обрежьте их перед загрузкой.

### Проверка существующих врачей

После включения этих полей проверьте всех уже опубликованных врачей. Карточки, в которых не заполнены обязательные сведения, заполните или снимите с публикации до заполнения.

### Если в рабочей БД раньше было поле `diplomas`

Поле `diplomas` заменено на `documents`. Если в рабочей базе уже были загружены файлы в старом поле, перенесите их в `documents` до удаления старого атрибута из базы: два пересекающихся поля оставлять нельзя. В этом репозитории локальной рабочей БД нет, перенос выполняется на стенде или в проде.

### `develop`

Start your Strapi application with autoReload enabled. [Learn more](https://docs.strapi.io/dev-docs/cli#strapi-develop)

```
npm run develop
# or
yarn develop
```

### `start`

Start your Strapi application with autoReload disabled. [Learn more](https://docs.strapi.io/dev-docs/cli#strapi-start)

```
npm run start
# or
yarn start
```

### `build`

Build your admin panel. [Learn more](https://docs.strapi.io/dev-docs/cli#strapi-build)

```
npm run build
# or
yarn build
```

## ⚙️ Deployment

Strapi gives you many possible deployment options for your project including [Strapi Cloud](https://cloud.strapi.io). Browse the [deployment section of the documentation](https://docs.strapi.io/dev-docs/deployment) to find the best solution for your use case.

```
yarn strapi deploy
```

## 📚 Learn more

- [Resource center](https://strapi.io/resource-center) - Strapi resource center.
- [Strapi documentation](https://docs.strapi.io) - Official Strapi documentation.
- [Strapi tutorials](https://strapi.io/tutorials) - List of tutorials made by the core team and the community.
- [Strapi blog](https://strapi.io/blog) - Official Strapi blog containing articles made by the Strapi team and the community.
- [Changelog](https://strapi.io/changelog) - Find out about the Strapi product updates, new features and general improvements.

Feel free to check out the [Strapi GitHub repository](https://github.com/strapi/strapi). Your feedback and contributions are welcome!

## ✨ Community

- [Discord](https://discord.strapi.io) - Come chat with the Strapi community including the core team.
- [Forum](https://forum.strapi.io/) - Place to discuss, ask questions and find answers, show your Strapi project and get feedback or just talk with other Community members.
- [Awesome Strapi](https://github.com/strapi/awesome-strapi) - A curated list of awesome things related to Strapi.

---

<sub>🤫 Psst! [Strapi is hiring](https://strapi.io/careers).</sub>
