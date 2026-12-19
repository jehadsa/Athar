<?php

namespace Database\Seeders;

use App\Models\CaseCategory;
use Illuminate\Database\Seeder;

class CaseCategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'جراحة', 'description' => 'عمليات جراحية وتدخلات طبية'],
            ['name' => 'أدوية', 'description' => 'تأمين أدوية إسعافية أو مزمنة'],
            ['name' => 'فحوصات وتحاليل', 'description' => 'صور شعاعية وتحاليل مخبرية'],
            ['name' => 'أورام وعلاج كيماوي', 'description' => 'حالات الأورام والمتابعة العلاجية'],
            ['name' => 'علاج فيزيائي وتأهيل', 'description' => 'جلسات تأهيل وعلاج حركي'],
        ];

        foreach ($categories as $category) {
            CaseCategory::firstOrCreate(
                ['name' => $category['name']],
                ['description' => $category['description']]
            );
        }
    }
}
