# «Дніпро» — Рієка | SEO-версия для GitHub Pages

## Установка

1. Откройте https://github.com/skiff11/dnipro-rijeka
2. В ветке main загрузите содержимое папки `dnipro-rijeka-seo`:
   - `index.html` (заменить прежний)
   - `sitemap.xml`
   - `.nojekyll` (необязательно, но не удалять, если уже есть)
   - всю папку `assets/images/`
   ВНИМАНИЕ: загружайте **содержимое**, а не внешнюю папку dnipro-rijeka-seo целиком.
   Все файлы должны находиться в каталоге, из которого GitHub Pages публикует сайт (обычно main / root).
3. Проверьте, что сайт открывается по адресу:
   https://skiff11.github.io/dnipro-rijeka/
   а карта сайта:
   https://skiff11.github.io/dnipro-rijeka/sitemap.xml

## Google Search Console (нужен ваш Google-аккаунт)

1. Откройте https://search.google.com/search-console
2. Выберите «URL prefix» и вставьте полный адрес:
   https://skiff11.github.io/dnipro-rijeka/
3. Выберите «HTML file verification» и скачайте предложенный Google файл `googleXXXXXXXX.html`.
   Загрузите его в тот же каталог GitHub, где лежит `index.html`, опубликуйте и нажмите «Verify».
   Не удаляйте файл подтверждения, иначе право собственности может быть потеряно.
4. В разделе «Sitemaps» отправьте:
   https://skiff11.github.io/dnipro-rijeka/sitemap.xml
5. В «URL Inspection» вставьте:
   https://skiff11.github.io/dnipro-rijeka/
   Нажмите «Test live URL», затем «Request indexing» (если доступно).

Google решает сам, будет ли страница проиндексирована, и когда это произойдёт.

## Важные примечания

* По состоянию на 2026 Googlebot обрабатывает лишь первые ~2 МБ HTML. В исходной версии
  фотографии были встроены в HTML, отчего файл весил больше 20 МБ. Здесь фото сохранены
  как отдельные файлы, поэтому основная HTML-страница занимает меньше 2 МБ.
* В этой архитектуре подстраницы с адресами вроде `#page-istoriya-orhanizatsiyi` — это
  фрагменты одной страницы. Google не обязан индексировать их как отдельные URL.
* На GitHub Pages для репозитория `dnipro-rijeka` файл `robots.txt`, размещённый в папке
  репозитория, НЕ станет robots.txt для всего домена `skiff11.github.io`, поэтому он не нужен.
* Если позднее будете экспортировать новую версию из редактора, повторно выполните
  оптимизацию, иначе большие встроенные фотографии снова попадут в HTML.
* Изменения SEO применяются к публичной копии. Ваш отдельный HTML-редактор не менялся.
