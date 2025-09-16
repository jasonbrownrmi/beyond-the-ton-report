//------------------------------------
// DATAWRAPPER HEIGHT
//------------------------------------
document.addEventListener('DOMContentLoaded', function() {
  const datawrapperIframes = document.querySelectorAll('iframe[id^="datawrapper-chart-"]');
  
  // Create a single message handler function that we can reference for removal
  const messageHandler = function(a) {
    if (void 0 !== a.data["datawrapper-height"]) {
      var e = document.querySelectorAll('iframe[id^="datawrapper-chart-"]');
      for (var t in a.data["datawrapper-height"]) for (var r = 0; r < e.length; r++) if (e[r].contentWindow === a.source) {
        var i = a.data["datawrapper-height"][t] + "px";
        e[r].style.height = i
      }
    }
  };

  // Add message listener
  window.addEventListener("message", messageHandler);

  // Clean up when the page is unloaded
  window.addEventListener('unload', function() {
    window.removeEventListener("message", messageHandler);
  });
});


//------------------------------------
// ELEMENTS
//------------------------------------
const sidebarTitle = document.querySelector("#sidebar__title");
const sidebarLinks = document.getElementById("sidebar__links");
const donateAnchor = document.querySelector("#donate-anchor");
const BREAKPOINT_DESKTOP = 1024;

const sidebar = () => {
  if (!sidebarTitle || !sidebarLinks) return;
  //------------------------------------
  // FOOTNOTE POPUP ALIGNMENT
  //------------------------------------
  //   document.querySelectorAll('.footnote').forEach(footnote => {
  //     footnote.addEventListener('mouseenter', function () {
  //         const rect = this.getBoundingClientRect();
  //         const popupWidth = 300; // Same as max-width in CSS
  //         const padding = 16; // Account for padding/margin

  //         console.log(rect.left, window.innerWidth - padding, popupWidth);

  //         // Check if popup overflows right side
  //         if (rect.left + popupWidth > window.innerWidth - padding) {
  //             this.classList.add('right-align');
  //             this.classList.remove('left-align');
  //         }
  //         // Check if popup overflows left side
  //         else if (rect.left - popupWidth - padding < 0) {
  //           console.log(rect.left, popupWidth, padding)
  //             this.classList.add('left-align');
  //             this.classList.remove('right-align');
  //         } else {
  //             this.classList.remove('right-align', 'left-align');
  //         }
  //     });
  // });

  //------------------------------------
  // DONATE OBSERVER
  //------------------------------------
  // Watch donate anchor to adjust sidebar height

  // Generate a threshold array with small intervals
  // const generateThreshold = (steps = 100) => {
  //   return Array.from({ length: steps + 1 }, (_, i) => i / steps);
  // };

  // if (donateAnchor) {
  //   const donateObserver = new window.IntersectionObserver(
  //     ([entry]) => {
  //       // Anchor sidebar as 'fixed'
  //       if (entry.isIntersecting) {
  //         const donateHeight = parseInt(entry.boundingClientRect.top);
  //         sidebarLinks.style.height = `${donateHeight}px`;
  //       }
  //     },
  //     {
  //       root: null,
  //       threshold: 0,
  //     }
  //   );

  //   donateObserver.observe(donateAnchor);
  // }

  //------------------------------------
  // SIDEBAR OBSERVER
  //------------------------------------
  // Watch title to trigger fixed sidebar
  // Makes sidebar sticky when Scroling down past Title
  const sidebarTitleObserver = new window.IntersectionObserver(
    ([entry]) => {
      // Anchor sidebar as 'fixed'
      if (entry.isIntersecting) {
        sidebarLinks.classList.remove("ma-sidebar__is-active");
        console.log("sidebar is not active");
        return;
      }

      if (entry.boundingClientRect.top > 0) {
      } else {
        if (window.innerWidth > BREAKPOINT_DESKTOP) {
          sidebarLinks.classList.add("ma-sidebar__is-active");
          console.log("sidebar is active");
        }
      }
    },
    {
      root: null,
      threshold: 0,
    }
  );
  sidebarTitleObserver.observe(sidebarTitle);

  // onresize
  const sidebarTitleResizeObserver = new window.ResizeObserver(
    ([entry]) => {
      // Anchor sidebar as 'fixed'
      if (window.innerWidth > BREAKPOINT_DESKTOP && window.scrollY > 390) {
        sidebarLinks.classList.add("ma-sidebar__is-active");
        console.log("sidebar is active resize");
        return;
      } else {
        sidebarLinks.classList.remove("ma-sidebar__is-active");
        console.log("sidebar is not active resize");
        return;
      }
    },
    {
      root: null,
      threshold: 0,
    }
  );
  sidebarTitleResizeObserver.observe(sidebarTitle);

  // //------------------------------------
  // // FOOTER OBSERVER
  // //------------------------------------
  // // Watch footer to avoid collision with sidebar
  const footer = document.querySelector("footer");
  if (footer) {
    const footerObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          // On enter (not on exit)
          if (entry.isIntersecting) {
            sidebarLinks.classList.add("is-hidden");
            return;
          } else {
            sidebarLinks.classList.remove("is-hidden");
            return;
          }
        });
      },
      {
        root: null,
        threshold: 0,
        rootMargin: "300px",
      }
    );

    footerObserver.observe(footer);
  }

  //------------------------------------
  // ANCHOR POINTS
  //------------------------------------
  // watch anchor points to activate relevant sidebar link
  const anchorPoints = document.querySelectorAll(".anchor-point");
  const anchorLinks = document.querySelectorAll(".sidebar__item");

  anchorLinks[0].classList.add("active");

  const anchorLinksCallback = (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const activeAnchorId = entry.target.dataset.anchor;

        // Get all active links and remove 'active' class
        const activeAnchorLinks = document.querySelectorAll(`.anchor-target-${activeAnchorId}`);

        [...anchorLinks].forEach((link) => {
          link.classList.remove("active");
        });

        [...activeAnchorLinks].forEach((link) => {
          link.classList.add("active");
        });
      } else {
        return;
      }
    });
  };

  const anchorLinksOptions = {
    root: null,
    threshold: 0,
    rootMargin: "0% 0% -80% 0%",
  };

  const anchorLinksObserver = new IntersectionObserver(anchorLinksCallback, anchorLinksOptions);

  for (let i = 0; i < anchorPoints.length; i++) {
    anchorLinksObserver.observe(anchorPoints[i]);
  }
};

//------------------------------------
// SIDEBAR
//------------------------------------
sidebar();

//------------------------------------
// MULTIPLE ARTICLES
//------------------------------------
const multipleArticles = document.querySelector(".multiple-articles__columns");

if (multipleArticles) {
  multipleArticles.classList.add("emfms");
  console.log("found multiple articles", multipleArticles);
}

//------------------------------------
// ACTION TYPE TOGGLE
//------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  const flowChart = document.querySelector(".es-flow-chart");
  const actionTypeToggle = flowChart.querySelector(".action-type-toggle");
  const buttons = actionTypeToggle.querySelectorAll(".toggle-btn");
  const reset = actionTypeToggle.querySelector(".toggle-reset");
  const items = flowChart.querySelectorAll(".es-flow-chart__item");

  function showItem(target) {
    items.forEach((item) => {
      item.classList.toggle("is-active", item.dataset.target === target);
    });
  }

  // Default: show the item with data-target="default"
  showItem("lcs");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.classList.contains("is-active")) {
        buttons.forEach((b) => b.classList.remove("is-active"));
        showItem("lcs");
      } else {
        buttons.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        showItem(btn.dataset.target);
      }
    });
  });

  reset.addEventListener("click", () => {
    buttons.forEach((b) => b.classList.remove("is-active"));
    showItem("default");
  });
});

//------------------------------------
// FOOTNOTE POPUP CLICK
//------------------------------------
document.addEventListener("DOMContentLoaded", function () {
  // console.log("DOMContentLoaded");
  document.querySelectorAll(".footnote").forEach((footnote) => {
    footnote.addEventListener("click", function (event) {
      event.stopPropagation(); // Prevent the click from bubbling up to the document
      const rect = this.getBoundingClientRect();
      const popupWidth = 300; // Same as max-width in CSS
      const padding = 16; // Account for padding/margin

      const footnoteContent = footnote.querySelector(".footnote-content");
      if (footnoteContent) {
        footnoteContent.style.display = "block";
      }

      // console.log(rect.left, window.innerWidth - padding, popupWidth);

      // Check if popup overflows right side
      if (rect.left + popupWidth > window.innerWidth - padding) {
        footnoteContent.classList.add("right-align");
        footnoteContent.classList.remove("left-align");
      }
      // Check if popup overflows left side
      else if (rect.left - popupWidth - padding < 0) {
        console.log(rect.left, popupWidth, padding);
        footnoteContent.classList.add("left-align");
        footnoteContent.classList.remove("right-align");
      } else {
        footnoteContent.classList.remove("right-align", "left-align");
      }
    });
  });

  //------------------------------------
  // FOOTNOTE POPUP CLICK OUTSIDE
  //------------------------------------
  // Add an event listener to the document to hide footnote content when clicking outside
  document.addEventListener("click", function () {
    document.querySelectorAll(".footnote-content").forEach((content) => {
      content.style.display = "none";
    });
  });
});