/* =========================
FILE: app.js
========================= */

const content = document.getElementById("content");
const tabs = document.getElementById("tabs");

const searchInput = document.getElementById("searchInput");
const moduleFilter = document.getElementById("moduleFilter");
const yearFilter = document.getElementById("yearFilter");
const monthFilter = document.getElementById("monthFilter");
const marksFilter = document.getElementById("marksFilter");
const repeatFilter = document.getElementById("repeatFilter");

const totalQuestions = document.getElementById("totalQuestions");
const showingCount = document.getElementById("showingCount");

let activeModule = "";

function initFilters(){

  modules.forEach(mod=>{

    const option = document.createElement("option");
    option.value = mod.id;
    option.textContent = mod.title;

    moduleFilter.appendChild(option);

  });

  const years = new Set();

  modules.forEach(mod=>{
    mod.questions.forEach(q=>{
      years.add(q.year);
    });
  });

  [...years]
    .sort((a,b)=>b-a)
    .forEach(year=>{

      const option = document.createElement("option");
      option.value = year;
      option.textContent = "20" + year;

      yearFilter.appendChild(option);

    });

}

function createTabs(){

  modules.forEach((mod,index)=>{

    const btn = document.createElement("button");

    btn.className = "tab";
    if(index===0){
      btn.classList.add("active");
      activeModule = mod.id;
    }

    btn.textContent = "Module " + (index+1);

    btn.onclick = ()=>{

      document
        .querySelectorAll(".tab")
        .forEach(t=>t.classList.remove("active"));

      btn.classList.add("active");

      activeModule = mod.id;

      render();

    };

    tabs.appendChild(btn);

  });

}

function getRepClass(rep){

  if(rep>=4) return "rep4";
  if(rep===3) return "rep3";
  if(rep===2) return "rep2";

  return "";

}

function render(){

  content.innerHTML = "";

  let total = 0;

  modules.forEach(mod=>{

    if(activeModule && mod.id !== activeModule){
      return;
    }

    const filteredQuestions = mod.questions.filter(q=>{

      const search = searchInput.value.toLowerCase();

      const matchSearch =
        q.q.toLowerCase().includes(search) ||
        q.topic.toLowerCase().includes(search);

      const matchModule =
        !moduleFilter.value ||
        mod.id === moduleFilter.value;

      const matchYear =
        !yearFilter.value ||
        q.year == yearFilter.value;

      const matchMonth =
        !monthFilter.value ||
        q.month === monthFilter.value;

      const matchMarks =
        !marksFilter.value ||
        q.marks == marksFilter.value;

      const matchRepeat =
        !repeatFilter.value ||
        q.repeated >= repeatFilter.value;

      return (
        matchSearch &&
        matchModule &&
        matchYear &&
        matchMonth &&
        matchMarks &&
        matchRepeat
      );

    });

    total += filteredQuestions.length;

    if(filteredQuestions.length===0){
      return;
    }

    const section = document.createElement("section");
    section.className = "module";

    section.innerHTML = `
      <div class="module-header">
        <h2>${mod.title}</h2>
        <p>${filteredQuestions.length} Questions Found</p>
      </div>
    `;

    const grid = document.createElement("div");
    grid.className = "questions";

    filteredQuestions.forEach(q=>{

      const card = document.createElement("div");

      card.className =
        `question ${getRepClass(q.repeated)}`;

      card.innerHTML = `

        <span class="qno">
          Q${q.Qno}
        </span>

        <div class="question-text">
          ${q.q}
        </div>

        <div class="meta">

          <span class="badge paper">
            ${q.month}${q.year}
          </span>

          <span class="badge paper">
            ${q.marks} Marks
          </span>

          <span class="badge paper">
            ${q.topic}
          </span>

          ${
            q.repeated >=2
            ?
            `<span class="badge repeat">
              ${q.repeated}× Repeated
            </span>`
            :
            ""
          }

        </div>

      `;

      grid.appendChild(card);

    });

    section.appendChild(grid);
    content.appendChild(section);

  });

  showingCount.textContent = total;

  totalQuestions.textContent =
    modules.reduce(
      (acc,mod)=>acc+mod.questions.length,
      0
    );

  if(total===0){

    content.innerHTML = `
      <div class="no-result">
        😔 No questions found.
      </div>
    `;

  }

}

[
  searchInput,
  moduleFilter,
  yearFilter,
  monthFilter,
  marksFilter,
  repeatFilter
].forEach(el=>{

  el.addEventListener("input",render);
  el.addEventListener("change",render);

});

document
  .getElementById("clearBtn")
  .addEventListener("click",()=>{

    searchInput.value = "";
    moduleFilter.value = "";
    yearFilter.value = "";
    monthFilter.value = "";
    marksFilter.value = "";
    repeatFilter.value = "";

    render();

  });

initFilters();
createTabs();
render();