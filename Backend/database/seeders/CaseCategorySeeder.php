<?php

namespace Database\Seeders;

use App\Models\CaseCategory;
use Illuminate\Database\Seeder;

class CaseCategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            [
                'name' => 'العمليات الجراحية',
                'description' => 'تغطية تكاليف العمليات الجراحية بمختلف تخصصاتها',
            ],
            [
                'name' => 'الأدوية والمستلزمات',
                'description' => 'تأمين الأدوية النوعية والمستلزمات الطبية',
            ],
            [
                'name' => 'الأمراض المزمنة',
                'description' => 'متابعة وعلاج الحالات المزمنة طويلة الأمد',
            ],
            [
                'name' => 'الحالات الإسعافية',
                'description' => 'تدخلات عاجلة وحالات الطوارئ والعناية المركزة',
            ],
            [
                'name' => 'الأمومة والطفولة',
                'description' => 'رعاية الحوامل وحديثي الولادة والأطفال',
            ],
            [
                'name' => 'الفحوصات والتشخيص',
                'description' => 'صور شعاعية وتحاليل مخبرية متخصصة',
            ],
            [
                'name' => 'التأهيل والأجهزة التعويضية',
                'description' => 'علاج فيزيائي وأطراف أو أجهزة مساعدة',
            ],
        ];

        foreach ($categories as $category) {
            CaseCategory::query()->firstOrCreate(
                ['name' => $category['name']],
                ['description' => $category['description']]
            );
        }
    }
}
