<?php

namespace App\Models;

<<<<<<< HEAD
use Illuminate\Database\Eloquent\Relations\Pivot;

class CharityUser extends Pivot
{
    protected $table = 'charity_user';


=======
use Illuminate\Database\Eloquent\Model;

class CharityUser extends Model
{
    //
    protected $table = 'charity_user';

>>>>>>> origin/main
    public $timestamps = false;

    protected $fillable = [
        'charity_id',
        'user_id',
        'position',
    ];
<<<<<<< HEAD

=======
>>>>>>> origin/main
}
