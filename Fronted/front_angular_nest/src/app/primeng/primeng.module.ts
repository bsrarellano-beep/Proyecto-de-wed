import { NgModule } from '@angular/core';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { DropdownModule } from 'primeng/dropdown';
import { ToolbarModule } from 'primeng/toolbar';
import { RippleModule } from 'primeng/ripple';
import { ImageModule } from 'primeng/image';
import { FileUploadModule } from 'primeng/fileupload';

const PRIMENG = [
  TableModule,
  DialogModule,
  ButtonModule,
  InputTextModule,
  InputNumberModule,
  InputTextareaModule,
  DropdownModule,
  ToolbarModule,
  RippleModule,
  ImageModule,
  FileUploadModule,
];

@NgModule({
  imports: PRIMENG,
  exports: PRIMENG
})
export class PrimengModule { }
