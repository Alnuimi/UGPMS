# سكريبت اختبار دورة حياة المشروع
# Workflow Testing Script

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "اختبار دورة حياة المشروع" -ForegroundColor Cyan
Write-Host "Project Lifecycle Workflow Test" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# التحقق من أن Backend يعمل
Write-Host "1. التحقق من Backend API..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5165/api/Colleges" -Method GET -UseBasicParsing -ErrorAction Stop
    if ($response.StatusCode -eq 200) {
        Write-Host "   ✅ Backend API يعمل بشكل صحيح" -ForegroundColor Green
    }
} catch {
    Write-Host "   ❌ Backend API غير متاح. تأكد من تشغيل API على http://localhost:5165" -ForegroundColor Red
    Write-Host "   خطأ: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""

# التحقق من Swagger
Write-Host "2. التحقق من Swagger UI..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5165/swagger" -Method GET -UseBasicParsing -ErrorAction Stop
    if ($response.StatusCode -eq 200) {
        Write-Host "   ✅ Swagger UI متاح على http://localhost:5165/swagger" -ForegroundColor Green
    }
} catch {
    Write-Host "   ⚠️  Swagger UI غير متاح (قد يكون هذا طبيعي)" -ForegroundColor Yellow
}

Write-Host ""

# التحقق من Frontend
Write-Host "3. التحقق من Frontend..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000" -Method GET -UseBasicParsing -ErrorAction Stop -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "   ✅ Frontend يعمل على http://localhost:3000" -ForegroundColor Green
    }
} catch {
    Write-Host "   ⚠️  Frontend غير متاح على http://localhost:3000" -ForegroundColor Yellow
    Write-Host "   تأكد من تشغيل Frontend: cd frontend && npm run dev" -ForegroundColor Yellow
}

Write-Host ""

# عرض معلومات الاختبار
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "معلومات الاختبار" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend API:" -ForegroundColor White
Write-Host "  URL: http://localhost:5165" -ForegroundColor Gray
Write-Host "  Swagger: http://localhost:5165/swagger" -ForegroundColor Gray
Write-Host ""
Write-Host "Frontend:" -ForegroundColor White
Write-Host "  URL: http://localhost:3000" -ForegroundColor Gray
Write-Host "  Project Lifecycle: http://localhost:3000/project-lifecycle" -ForegroundColor Gray
Write-Host ""
Write-Host "ملفات الاختبار:" -ForegroundColor White
Write-Host "  - WORKFLOW_TESTING_GUIDE.md (دليل اختبار شامل)" -ForegroundColor Gray
Write-Host "  - TEST_SCENARIOS.md (سيناريوهات اختبار سريعة)" -ForegroundColor Gray
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "جاهز للاختبار! 🚀" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
