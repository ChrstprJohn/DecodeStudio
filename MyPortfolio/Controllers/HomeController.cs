using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using MyPortfolio.Models.ViewModels;
using MyPortfolio.Services;
using System.Diagnostics;

namespace MyPortfolio.Controllers
{
    public class HomeController : Controller
    {
        private readonly HomeService _homeService;
        private readonly PublicPortfolioSnapshot _snapshot;

        public HomeController(HomeService homeService, PublicPortfolioSnapshot snapshot)
        {
            _homeService = homeService;
            _snapshot = snapshot;
        }

        public async Task<IActionResult> Index()
        {
            var model = await _snapshot.GetAsync(_homeService);
            ViewData["StudioName"] = model.StudioName;
            return View(model);
        }

        [AllowAnonymous]
        public IActionResult Error()
        {
            return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
        }
    }
}
