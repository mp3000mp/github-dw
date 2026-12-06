<?php

declare(strict_types=1);

namespace App\Tests;

use PHPUnit\Framework\TestCase;

/**
 * Guard rail on the test layout: `tests/X/FooTest.php` tests `src/X/Foo.php`, which is how the
 * related tests of a change are found. A test with no matching class is misplaced or misnamed,
 * unless it tests something that is not a class and is listed in NOT_A_CLASS.
 */
final class TestLayoutTest extends TestCase
{
    /** Tests of something other than one class of src/, relative to tests/. */
    private const NOT_A_CLASS = [
        'TestLayoutTest.php',             // the tests/ folder itself
    ];

    public function testEveryTestMatchesAClassOfSrc(): void
    {
        $root = \dirname(__DIR__);
        $orphans = [];
        $files = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator(__DIR__, \FilesystemIterator::SKIP_DOTS));
        foreach ($files as $file) {
            $path = substr($file->getPathname(), \strlen(__DIR__) + 1);
            if (!str_ends_with($path, 'Test.php') || \in_array($path, self::NOT_A_CLASS, true)) {
                continue;
            }
            $source = 'src/'.substr($path, 0, -\strlen('Test.php')).'.php';
            if (!is_file($root.'/'.$source)) {
                $orphans[] = "tests/$path (no $source)";
            }
        }
        sort($orphans);

        self::assertSame([], $orphans, 'Move or rename these tests to mirror src/, or list them in NOT_A_CLASS if they test no class.');
    }
}
