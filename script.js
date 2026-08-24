const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];

window.addEventListener("load", () => {
  setTimeout(() => $("#loader")?.classList.add("hide"), 450);
});

const navbar = $("#navbar");
const backTop = $("#backTop");
const cursorGlow = $(".cursor-glow");

window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", scrollY > 20);
  backTop.classList.toggle("show", scrollY > 650);

  const sections = $$("main section[id]");
  let current = "";
  sections.forEach(section => {
    if (scrollY >= section.offsetTop - 150) current = section.id;
  });
  $$(".nav-links a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === `#${current}`));
}, {passive:true});

backTop.addEventListener("click", () => scrollTo({top:0, behavior:"smooth"}));

const menuToggle = $("#menuToggle");
const navLinks = $("#navLinks");
menuToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", open);
});
$$(".nav-links a").forEach(a => a.addEventListener("click", () => {
  navLinks.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

if (cursorGlow) {
  window.addEventListener("pointermove", e => {
    cursorGlow.style.left = `${e.clientX}px`;
    cursorGlow.style.top = `${e.clientY}px`;
  }, {passive:true});
}

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, {threshold:.1});
$$(".reveal").forEach(el => revealObserver.observe(el));

$$(".tilt-card").forEach(card => {
  card.addEventListener("pointermove", e => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || innerWidth < 900) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX-r.left)/r.width-.5;
    const y = (e.clientY-r.top)/r.height-.5;
    card.style.transform = `perspective(900px) rotateX(${y*-5}deg) rotateY(${x*5}deg) translateY(-3px)`;
  });
  card.addEventListener("pointerleave", () => card.style.transform = "");
});

$$(".magnetic").forEach(btn => {
  btn.addEventListener("pointermove", e => {
    if (innerWidth < 900) return;
    const r=btn.getBoundingClientRect(), x=(e.clientX-r.left-r.width/2)*.12, y=(e.clientY-r.top-r.height/2)*.12;
    btn.style.transform=`translate(${x}px,${y}px)`;
  });
  btn.addEventListener("pointerleave",()=>btn.style.transform="");
});

$$(".filter").forEach(filter => {
  filter.addEventListener("click", () => {
    $$(".filter").forEach(f => f.classList.remove("active"));
    filter.classList.add("active");
    const value = filter.dataset.filter;
    $$(".project-card").forEach(card => {
      const cats = card.dataset.category.split(" ");
      const show = value === "all" || cats.includes(value);
      card.classList.toggle("is-hidden", !show);
    });
  });
});

const modal = $("#projectModal");
const modalTitle = $("#modalTitle"), modalDescription = $("#modalDescription"), modalTech = $("#modalTech");
function openProject(card){
  modalTitle.textContent = card.dataset.title;
  modalDescription.textContent = card.dataset.description;
  modalTech.innerHTML = card.dataset.tech.split("•").map(x => `<span>${x.trim()}</span>`).join("");
  modal.classList.add("open");
  modal.setAttribute("aria-hidden","false");
  document.body.classList.add("modal-open");
}
function closeModal(){
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden","true");
  document.body.classList.remove("modal-open");
}
$$(".project-open").forEach(btn => btn.addEventListener("click", () => openProject(btn.closest(".project-card"))));
$$("[data-close-modal]").forEach(el => el.addEventListener("click", closeModal));
document.addEventListener("keydown", e => { if(e.key === "Escape") closeModal(); });

const toast = $("#toast");
function showToast(message){
  toast.textContent=message; toast.classList.add("show");
  setTimeout(()=>toast.classList.remove("show"),3200);
}
$$(".learn-more").forEach(btn => btn.addEventListener("click",()=>{
  showToast(btn.closest(".service-card").dataset.detail);
}));

$("#resumeBtn").addEventListener("click", e => {
  e.preventDefault();
  showToast("Add your real resume file and update this button in index.html.");
});

$$(".placeholder-link").forEach(link => link.addEventListener("click", e=>{
  e.preventDefault();
  showToast("Replace this placeholder with your real profile URL.");
}));

$("#contactForm").addEventListener("submit", e => {
  e.preventDefault();
  const form=e.currentTarget, status=$("#formStatus");
  if(!form.checkValidity()){
    status.textContent="Please complete the required fields.";
    status.className="form-status error";
    form.reportValidity();
    return;
  }

  const data = new FormData(form);
  const name = data.get("name");
  const email = data.get("email");
  const phone = data.get("phone") || "Not provided";
  const company = data.get("company") || "Not provided";
  const service = data.get("service");
  const budget = data.get("budget");
  const details = data.get("details");

  const subject = `New Project Request — ${name}`;
  const body = [
    `Hello Ankit,`,
    ``,
    `I would like to discuss a project.`,
    ``,
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone}`,
    `Company / Business: ${company}`,
    `Service Required: ${service}`,
    `Budget Range: ${budget}`,
    ``,
    `Project Details:`,
    details,
    ``,
    `Sent from the Ankit Freelancer portfolio.`
  ].join("\n");

  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=anki02062008%40gmail.com&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.open(gmailUrl, "_blank", "noopener,noreferrer");

  status.textContent="Gmail opened with your project request ready to send.";
  status.className="form-status";
  showToast("Gmail opened — review and send your request.");
});

/* Lightweight chakra particles: capped count to keep the page smooth. */
(function initChakraParticles(){
  const host = document.querySelector(".chakra-particles");
  if (!host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const count = window.innerWidth < 700 ? 10 : 20;
  const frag = document.createDocumentFragment();
  for(let i=0;i<count;i++){
    const p=document.createElement("i");
    p.className="chakra-particle";
    p.style.left=(Math.random()*100)+"%";
    p.style.top=(45+Math.random()*55)+"%";
    p.style.setProperty("--dur",(4.5+Math.random()*5)+"s");
    p.style.setProperty("--delay",(Math.random()*5)+"s");
    p.style.setProperty("--drift",((Math.random()-.5)*90)+"px");
    frag.appendChild(p);
  }
  host.appendChild(frag);
})();
