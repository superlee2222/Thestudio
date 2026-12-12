/* ==========================================================================
   THE STUDIO - jQuery Interactive Script
   ========================================================================== */

$(function () {
  "use strict";

  var $window = $(window);
  var $header = $(".site-header");
  var $mobileDrawer = $("#mobileDrawer");
  var $menuToggle = $(".btn-menu-toggle");

  /* ------------------------------------------------------------------------
     1. 모바일 / 태블릿 햄버거 메뉴 토글 (768px / 480px)
     ------------------------------------------------------------------------ */
  $menuToggle.on("click", function () {
    var isOpen = $mobileDrawer.is(":visible");
    if (isOpen) {
      $mobileDrawer.stop(true, true).slideUp(220, function () {
        $mobileDrawer.attr("hidden", true);
      });
      $menuToggle.attr("aria-expanded", "false");
    } else {
      $mobileDrawer.removeAttr("hidden").hide().stop(true, true).slideDown(220);
      $menuToggle.attr("aria-expanded", "true");
    }
  });

  $window.on("resize", function () {
    if ($window.width() > 768 && $mobileDrawer.is(":visible")) {
      $mobileDrawer.hide().attr("hidden", true);
      $menuToggle.attr("aria-expanded", "false");
    }
  });

  /* ------------------------------------------------------------------------
     2. 부드러운 스크롤 내비게이션 & 현재 섹션 활성화
     ------------------------------------------------------------------------ */
  function scrollToSection(targetSelector) {
    var $target = $(targetSelector);
    if (!$target.length) return;

    var headerHeight = $header.outerHeight() || 0;
    var offsetTop = Math.max(0, $target.offset().top - headerHeight + 2);

    $("html, body").stop(true).animate({ scrollTop: offsetTop }, 450);
  }

  $('a[href^="#"]').on("click", function (e) {
    var href = $(this).attr("href");
    if (!href || href === "#") return;

    if ($(this).hasClass("js-social-btn")) {
      return;
    }

    var $target = $(href);
    if ($target.length) {
      e.preventDefault();
      if ($mobileDrawer.is(":visible")) {
        $mobileDrawer.stop(true, true).slideUp(180, function () {
          $mobileDrawer.attr("hidden", true);
        });
        $menuToggle.attr("aria-expanded", "false");
      }
      scrollToSection(href);
    }
  });

  $("#btnScrollTop").on("click", function () {
    $("html, body").stop(true).animate({ scrollTop: 0 }, 450);
  });

  var sectionIds = ["#services", "#intro", "#spaces", "#gallery", "#reservation"];
  $window.on("scroll", function () {
    var scrollPos = $window.scrollTop() + ($header.outerHeight() || 72) + 80;
    var currentId = "";

    $.each(sectionIds, function (_, id) {
      var $sec = $(id);
      if ($sec.length && $sec.offset().top <= scrollPos) {
        currentId = id;
      }
    });

    $(".nav-link").removeClass("is-active");
    if (currentId) {
      $('.nav-link[href="' + currentId + '"]').addClass("is-active");
    }
  });

  /* ------------------------------------------------------------------------
     3. 메인 히어로 슬라이더 (자동 전환, 좌우 버튼, 인디케이터, 터치 스와이프)
     ------------------------------------------------------------------------ */
  var $slides = $(".hero-slide");
  var $dots = $(".slider-dot");
  var currentSlide = 0;
  var totalSlides = $slides.length;
  var sliderTimer = null;

  function goToSlide(index) {
    currentSlide = (index + totalSlides) % totalSlides;
    $slides.removeClass("is-active").eq(currentSlide).addClass("is-active");
    $dots
      .removeClass("is-active")
      .attr("aria-selected", "false")
      .eq(currentSlide)
      .addClass("is-active")
      .attr("aria-selected", "true");
  }

  function startSliderAuto() {
    stopSliderAuto();
    sliderTimer = setInterval(function () {
      goToSlide(currentSlide + 1);
    }, 5500);
  }

  function stopSliderAuto() {
    if (sliderTimer) {
      clearInterval(sliderTimer);
      sliderTimer = null;
    }
  }

  $(".slider-prev").on("click", function () {
    goToSlide(currentSlide - 1);
    startSliderAuto();
  });

  $(".slider-next").on("click", function () {
    goToSlide(currentSlide + 1);
    startSliderAuto();
  });

  $dots.on("click", function () {
    var idx = Number($(this).data("index"));
    goToSlide(idx);
    startSliderAuto();
  });

  $(".hero-section")
    .on("mouseenter", stopSliderAuto)
    .on("mouseleave", startSliderAuto);

  // 모바일 터치 스와이프 지원
  var touchStartX = 0;
  $(".hero-section").on("touchstart", function (e) {
    if (e.originalEvent.touches && e.originalEvent.touches.length) {
      touchStartX = e.originalEvent.touches[0].clientX;
    }
  });

  $(".hero-section").on("touchend", function (e) {
    if (!e.originalEvent.changedTouches || !e.originalEvent.changedTouches.length) {
      return;
    }
    var diffX = touchStartX - e.originalEvent.changedTouches[0].clientX;
    if (Math.abs(diffX) > 45) {
      goToSlide(diffX > 0 ? currentSlide + 1 : currentSlide - 1);
      startSliderAuto();
    }
  });

  startSliderAuto();

  /* ------------------------------------------------------------------------
     4. 테마별 공간 필터 탭
     ------------------------------------------------------------------------ */
  var $spacesGrid = $(".spaces-grid");
  var $spaceCards = $(".space-card");

  $(".filter-tab").on("click", function () {
    var $btn = $(this);
    var filter = $btn.data("filter");

    $(".filter-tab")
      .removeClass("is-active")
      .attr("aria-selected", "false");
    $btn.addClass("is-active").attr("aria-selected", "true");

    if (filter === "all") {
      $spacesGrid.removeClass("is-filtered");
      $spaceCards.stop(true, true).fadeIn(220);
    } else {
      $spacesGrid.addClass("is-filtered");
      $spaceCards.each(function () {
        var $card = $(this);
        if ($card.data("category") === filter) {
          $card.stop(true, true).fadeIn(220);
        } else {
          $card.stop(true, true).hide();
        }
      });
    }
  });

  /* ------------------------------------------------------------------------
     5. 공간 상세 모달 & 포토 갤러리 라이트박스
     ------------------------------------------------------------------------ */
  var $modal = $("#studioModal");
  var $modalImg = $("#modalImg");
  var $modalMeta = $("#modalMeta");
  var $modalTitle = $("#modalTitle");
  var $modalDesc = $("#modalDesc");
  var $modalReserveBtn = $("#modalReserveBtn");
  var $modalArrows = $(".modal-arrow");

  var $galleryItems = $(".gallery-item");
  var galleryIndex = 0;
  var modalMode = "space"; // "space" | "gallery"
  var selectedSpaceName = "";

  function openSpaceModal($card) {
    modalMode = "space";
    selectedSpaceName = $card.data("room");

    $modalImg.attr("src", $card.data("img")).attr("alt", selectedSpaceName);
    $modalMeta.text($card.data("spec"));
    $modalTitle.text(selectedSpaceName);
    $modalDesc.text($card.data("desc"));

    $modalArrows.hide();
    $modalReserveBtn.show();
    $modal.removeAttr("hidden").hide().fadeIn(180);
    $("body").css("overflow", "hidden");
  }

  function renderGalleryModal(index) {
    var total = $galleryItems.length;
    galleryIndex = (index + total) % total;
    var $item = $galleryItems.eq(galleryIndex);

    $galleryItems.removeClass("is-highlighted");
    $item.addClass("is-highlighted");

    $modalImg.attr("src", $item.data("src")).attr("alt", $item.data("title"));
    $modalMeta.text($item.data("meta"));
    $modalTitle.text($item.data("title"));
    $modalDesc.text("THE STUDIO 아카이브 컬렉션 (" + (galleryIndex + 1) + " / " + total + ")");
  }

  function openGalleryModal(index) {
    modalMode = "gallery";
    renderGalleryModal(index);
    $modalArrows.show();
    $modalReserveBtn.hide();
    $modal.removeAttr("hidden").hide().fadeIn(180);
    $("body").css("overflow", "hidden");
  }

  function closeModal() {
    $modal.fadeOut(150, function () {
      $modal.attr("hidden", true);
    });
    $("body").css("overflow", "");
  }

  $spaceCards.on("click", function () {
    openSpaceModal($(this));
  });

  $galleryItems.on("click", function () {
    var idx = Number($(this).data("index"));
    openGalleryModal(idx);
  });

  // 갤러리 섹션 상단 좌우 화살표로 강조 항목 순환
  $(".gallery-prev").on("click", function () {
    var nextIdx = (galleryIndex - 1 + $galleryItems.length) % $galleryItems.length;
    galleryIndex = nextIdx;
    $galleryItems.removeClass("is-highlighted").eq(galleryIndex).addClass("is-highlighted");
  });

  $(".gallery-next").on("click", function () {
    var nextIdx = (galleryIndex + 1) % $galleryItems.length;
    galleryIndex = nextIdx;
    $galleryItems.removeClass("is-highlighted").eq(galleryIndex).addClass("is-highlighted");
  });

  $(".modal-prev").on("click", function () {
    if (modalMode === "gallery") {
      renderGalleryModal(galleryIndex - 1);
    }
  });

  $(".modal-next").on("click", function () {
    if (modalMode === "gallery") {
      renderGalleryModal(galleryIndex + 1);
    }
  });

  $(".modal-close, .modal-backdrop").on("click", closeModal);

  $(document).on("keydown", function (e) {
    if ($modal.is(":visible")) {
      if (e.key === "Escape") {
        closeModal();
      } else if (modalMode === "gallery" && e.key === "ArrowLeft") {
        renderGalleryModal(galleryIndex - 1);
      } else if (modalMode === "gallery" && e.key === "ArrowRight") {
        renderGalleryModal(galleryIndex + 1);
      }
    }
  });

  $modalReserveBtn.on("click", function () {
    if (selectedSpaceName) {
      $("#bookRoom").val(selectedSpaceName).trigger("change");
    }
    closeModal();
    scrollToSection("#reservation");
  });

  /* ------------------------------------------------------------------------
     6. 예약 폼 실시간 견적 계산 및 유효성 검사
     ------------------------------------------------------------------------ */
  var $bookRoom = $("#bookRoom");
  var $bookHours = $("#bookHours");
  var $bookDate = $("#bookDate");
  var $estimatedPrice = $("#estimatedPrice");
  var $formMessage = $("#formMessage");

  // 기본 예약 날짜를 내일로 설정
  var tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  var yyyy = tomorrow.getFullYear();
  var mm = String(tomorrow.getMonth() + 1).padStart(2, "0");
  var dd = String(tomorrow.getDate()).padStart(2, "0");
  var minDateStr = yyyy + "-" + mm + "-" + dd;
  $bookDate.attr("min", minDateStr).val(minDateStr);

  function updateEstimate() {
    var rate = Number($bookRoom.find("option:selected").data("rate")) || 70000;
    var hours = Number($bookHours.val()) || 2;
    var total = rate * hours;
    $estimatedPrice.text(total.toLocaleString("ko-KR") + "원");
  }

  $bookRoom.on("change", updateEstimate);
  $bookHours.on("change", updateEstimate);
  updateEstimate();

  $("#bookingForm").on("submit", function (e) {
    e.preventDefault();

    var room = $.trim($bookRoom.val());
    var date = $.trim($bookDate.val());
    var time = $.trim($("#bookTime").val());
    var hours = $.trim($bookHours.val());
    var name = $.trim($("#bookName").val());
    var phone = $.trim($("#bookPhone").val());
    var estimate = $estimatedPrice.text();

    $formMessage.removeClass("is-error is-success").attr("hidden", true);

    if (!date) {
      $formMessage
        .addClass("is-error")
        .text("예약 날짜를 선택해 주세요.")
        .removeAttr("hidden");
      $bookDate.trigger("focus");
      return;
    }

    if (name.length < 2) {
      $formMessage
        .addClass("is-error")
        .text("예약자 성함을 2자 이상 입력해 주세요.")
        .removeAttr("hidden");
      $("#bookName").trigger("focus");
      return;
    }

    var phoneDigits = phone.replace(/[^0-9]/g, "");
    if (phoneDigits.length < 9) {
      $formMessage
        .addClass("is-error")
        .text("올바른 연락처(예: 010-1234-5678)를 입력해 주세요.")
        .removeAttr("hidden");
      $("#bookPhone").trigger("focus");
      return;
    }

    $formMessage
      .addClass("is-success")
      .text(
        name +
          "님, [" +
          room +
          "] " +
          date +
          " " +
          time +
          " (" +
          hours +
          "시간 / 예상 " +
          estimate +
          ") 예약 신청이 정상 접수되었습니다."
      )
      .removeAttr("hidden");

    $("#bookNote").val("");
  });

  /* ------------------------------------------------------------------------
     7. 푸터 소셜 링크 피드백 (브라우저 팝업 없이 안내)
     ------------------------------------------------------------------------ */
  $(".js-social-btn").on("click", function (e) {
    e.preventDefault();
    var network = $(this).data("network");
    var $notice = $("#socialNotice");
    if (!$notice.length) {
      $notice = $('<p id="socialNotice" class="footer-social-notice"></p>');
      $(".footer-brand-col").append($notice);
    }
    $notice.stop(true, true).hide().text("THE STUDIO 공식 " + network + " 채널로 연결 준비 중입니다. (문의: contact@thestudio.kr)").fadeIn(200);
  });
});
