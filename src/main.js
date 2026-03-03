const API_BASE = "https://paw-hut.b.goit.study/api"; 
const petsList = document.getElementById('pets-list');
const filterList = document.getElementById('filter-list');
const loadMoreBtn = document.getElementById('load-more');
const loader = document.getElementById('loader');

let currentPage = 1;
let currentCategoryId = ""; 

const getLimit = () => window.innerWidth >= 1440 ? 9 : 8;

const toggleLoader = (show) => {
  if (show) loader.classList.remove('is-hidden');
  else loader.classList.add('is-hidden');
};
// 1. ОТРИМАННЯ КАТЕГОРІЙ 
 
async function fetchCategories() {
  try {
    const response = await fetch(`${API_BASE}/categories`);
    const categories = await response.json();

    // Кнопка "Всі" за замовчуванням активна, ID порожній
    let markup = `<li><button type="button" class="filter-btn active" data-id="">Всі</button></li>`;
    
    markup += categories.map(cat => 
      `<li><button type="button" class="filter-btn" data-id="${cat._id}">${cat.name}</button></li>`
    ).join('');

    filterList.innerHTML = markup;
  } catch (error) {
    console.error("Помилка завантаження категорій:", error);
  }
}

/**
 * 2. ОТРИМАННЯ ТВАРИН З БД (маршрут /api/animals)
 */
async function fetchAnimals(page = 1, categoryId = "") {
  const limit = getLimit();
  
  // Формуємо URL згідно з документацією: використовуємо 'categoryId'
  let url = `${API_BASE}/animals?page=${page}&limit=${limit}`;

  if (categoryId && categoryId !== "") {
    url += `&categoryId=${categoryId}`; // ПАРАМЕТР ЗГІДНО ДОКУМЕНТАЦІЇ
  }

  try {
    const response = await fetch(url);
    const data = await response.json();

    // Дані з вашої схеми: { animals: [...], totalItems: N }
    const animals = data.animals || [];
    const totalItems = data.totalItems || 0;

    // Рендеримо картки. Якщо page 1 — очищуємо список (для нової категорії)
    renderCards(animals, page === 1);
    
    // Перевірка видимості кнопки "Завантажити ще" (ТЗ)
    const currentDisplayed = petsList.children.length;
    if (currentDisplayed >= totalItems || animals.length === 0) {
      loadMoreBtn.style.display = "none";
    } else {
      loadMoreBtn.style.display = "block";
    }
  } catch (error) {
    console.error("Помилка завантаження тварин:", error);
  }
}

/**
 * 3. ГЕНЕРАЦІЯ КАРТОК (image, name, species, gender, age, shortDescription)
 */
function renderCards(animals, isNewSearch) {
  const markup = animals.map(pet => `
    <li class="pet-card">
      <picture class="pet-img-thumb">
        <source srcset="${pet.image}" media="(min-width: 320px)">
        <img src="${pet.image}" alt="${pet.name}" class="pet-img" loading="lazy">
      </picture>
      <div class="pet-content">
        <p class="pet-species">${pet.species}</p>
        <h3 class="pet-name">${pet.name}</h3>
        <ul class="pet-tags">
          ${pet.categories ? pet.categories.map(c => `<li>${c.name}</li>`).join('') : ''}
        </ul>
        <div class="pet-meta">
          <span><b>Вік:</b> ${pet.age}</span> | <span><b>Стать:</b> ${pet.gender}</span>
        </div>
        <p class="pet-short-desc">${pet.shortDescription}</p>
        <button type="button" class="learn-more-btn" data-id="${pet._id}">Дізнатись більше</button>
      </div>
    </li>
  `).join('');

  if (isNewSearch) {
    petsList.innerHTML = markup;
  } else {
    petsList.insertAdjacentHTML('beforeend', markup);
  }
}

/**
 * 4. ОБРОБНИКИ ПОДІЙ
 */

// Фільтрація: клік по категоріях
filterList.addEventListener('click', async (e) => {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;

  // Стилі акценту (ТЗ)
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  // Новий запит до БД за вибраною категорією
  currentCategoryId = btn.dataset.id; 
  currentPage = 1;

  await fetchAnimals(currentPage, currentCategoryId);
});

// Кнопка "Завантажити ще" (ТЗ)
loadMoreBtn.addEventListener('click', async () => {
  currentPage += 1;
  // Додає наступну порцію саме поточної категорії
  await fetchAnimals(currentPage, currentCategoryId);
});


/**
 * ЗАПУСК ПРИ ВІДКРИТТІ (ТЗ)
 */
document.addEventListener('DOMContentLoaded', () => {
  fetchCategories(); // Завантажуємо кнопки фільтрів
  fetchAnimals(1, ""); // Завантажуємо перші 8/9 тварин (Всі)
});