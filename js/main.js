import { Modal } from "./modal.js";
import { bookStorage } from "./storage.js";

function app() {
    const modal = new Modal();
    const container = document.querySelector(".product-container");

    let currentPage = 1;
    const perPage = 6; // скільки книжок показувати на сторінці


    let filterState = {
        search: "",
        genre: "",
        sort: "",
    };

    const searchInput = document.getElementById("searchInput");
    const filterGenre = document.getElementById("filterGenre");
    const sortSelect = document.getElementById("sortSelect");

    searchInput.addEventListener("input", () => {
        filterState.search = searchInput.value.trim().toLowerCase();
        renderBooks();
    });

    filterGenre.addEventListener("change", () => {
        filterState.genre = filterGenre.value;
        renderBooks();
    });

    sortSelect.addEventListener("change", () => {
        filterState.sort = sortSelect.value;
        renderBooks();
    });

    // Додавання книги
    modal.onSubmit = (bookData) => {
        bookStorage.add(bookData);
        renderBooks();
    }

    // Відкрити модалку
    document.getElementById("btnCreate").addEventListener("click", () => modal.open());

    // === РЕДАГУВАННЯ КНИГИ ===
    function openEditModal(id) {
        const book = bookStorage.getById(id);

        modal.open("Редагувати книгу");

        modal.form.bookTitle.value = book.title;
        modal.form.bookAuthor.value = book.author;
        modal.form.bookGenre.value = book.genre;
        modal.form.bookPrice.value = book.price;
        modal.form.bookQty.value = book.qty;
        modal.form.bookDescription.value = book.description;
        modal.form.bookPhoto.value = book.photo;

        modal.onSubmit = (updatedData) => {
            bookStorage.update(id, updatedData);
            renderBooks();
        };
    }

    // === ВИДАЛЕННЯ КНИГИ ===
    const confirmModal = document.getElementById("confirmModal");
    const confirmYes = document.getElementById("confirmYes");
    const confirmNo = document.getElementById("confirmNo");

    let deleteId = null;

    // Відкриття модалки
    function openDeleteConfirm(id) {
        deleteId = id;
        confirmModal.classList.add("active");
    }

    confirmYes.onclick = () => {
        const deletedBook = bookStorage.delete(deleteId);
        confirmModal.classList.remove("active");
        renderBooks();
        if (deletedBook) {
            alert(`Книгу "${deletedBook.title}" видалено!`);
        }
    };

    confirmNo.onclick = () => {
        confirmModal.classList.remove("active");
    };

    confirmModal.addEventListener("click", (e) => {
        if (e.target === confirmModal) {
            confirmModal.classList.remove("active");
        }
    });

    document.addEventListener("keydown", (e) => {
        if (confirmModal.classList.contains("active")) {
            if (e.key === "Escape") {
                confirmModal.classList.remove("active");
            }
        }
    });



    function renderBooks() {
        let books = bookStorage.getAll();

        // --- 1. Пошук ---
        if (filterState.search) {
            books = books.filter(b =>
                b.title.toLowerCase().includes(filterState.search) ||
                b.author.toLowerCase().includes(filterState.search)
            );
        }

        // --- 2. Фільтр за жанром ---
        if (filterState.genre) {
            books = books.filter(b => b.genre === filterState.genre);
        }

        // --- 3. Сортування ---
        switch (filterState.sort) {
            case "price_asc":
                books.sort((a, b) => Number(a.price) - Number(b.price));
                break;
            case "price_desc":
                books.sort((a, b) => Number(b.price) - Number(a.price));
                break;
            case "title_asc":
                books.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case "title_desc":
                books.sort((a, b) => b.title.localeCompare(a.title));
                break;
        }

        // --- 4. Пагінація ---
        const paginationContainer = document.getElementById("pagination");

        // якщо змінюється кількість елементів — переходимо на сторінку 1
        const totalPages = Math.ceil(books.length / perPage);
        if (currentPage > totalPages) currentPage = 1;

        // Вираховуємо які записи показати
        const start = (currentPage - 1) * perPage;
        const end = start + perPage;
        const booksToShow = books.slice(start, end);


        if (books.length === 0) {
            container.innerHTML = `<p style="text-align:center; color:#7f8c8d; margin-top:50px;">
            Тут будуть відображатися книги...
        </p>`;
            return;
        }

        container.innerHTML = booksToShow.map(book => `
        <div class="book-card" data-id="${book.id}"
            style="border:1px solid #ddd; padding:15px; margin-bottom:15px; border-radius:8px; position:relative;">

            <img src="${book.photo}" alt="${book.title}"
                style="width:80px; height:120px; object-fit:cover; float:left; margin-right:15px; border-radius:4px;">

            <h3>${book.title}</h3>
            <p>Автор: ${book.author}</p>
            <p>Жанр: ${book.genre}</p>
            <p>Ціна: ${book.price} грн | Кількість: ${book.qty}</p>

            <p style="clear:both; font-size:13px; color:#777; margin-top:10px;">
                ${book.description}
            </p>

            <div style="margin-top:10px; display:flex; gap:10px;">
                <button class="btn-edit" data-id="${book.id}">
                    <img src="./image/edit.png" class="icon icon-edit">
                    Редагувати
                </button>

                <button class="btn-delete" data-id="${book.id}">
                    <img src="./image/trash.png" class="icon icon-delete">
                    Видалити
                </button>
            </div>
        </div>
    `).join('');

        // --- Рендер кнопок пагінації ---
        let html = "";

        // Кнопка «Назад»
        html += `<button class="${currentPage === 1 ? "disabled" : ""}" 
            data-page="${currentPage - 1}">
            ←
        </button>`;

        // Цифри
        for (let i = 1; i <= totalPages; i++) {
            html += `<button 
                data-page="${i}"
                class="${i === currentPage ? "active-page" : ""}">
                ${i}
            </button>`;
        }

        // Кнопка «Вперед»
        html += `<button class="${currentPage === totalPages ? "disabled" : ""}"
            data-page="${currentPage + 1}">
            →
        </button>`;

        paginationContainer.innerHTML = html;


        // Обробники подій
        document.querySelectorAll(".btn-edit").forEach(btn =>
            btn.addEventListener("click", () => openEditModal(btn.dataset.id))
        );

        document.querySelectorAll(".btn-delete").forEach(btn =>
            btn.addEventListener("click", () => openDeleteConfirm(btn.dataset.id))
        );
    }

    const paginationContainer = document.getElementById("pagination");

    paginationContainer.addEventListener("click", (e) => {
        if (!e.target.dataset.page) return;
        const page = Number(e.target.dataset.page);

        if (page < 1) return;
        if (page > Math.ceil(bookStorage.getAll().length / perPage)) return;

        currentPage = page;
        renderBooks();
    });


    renderBooks();
}

document.addEventListener("DOMContentLoaded", app);
